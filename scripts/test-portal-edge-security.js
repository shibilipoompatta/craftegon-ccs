/**
 * Regression test suite for Cloudflare Pages Edge Portal Authentication,
 * Tenant Isolation, Upload Ticket Signing, and Edge Routing/Header Hardening.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const assert = require('assert');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist-public');
const SHARED_PATH = path.join(ROOT, 'functions/api/v1/portal/_shared.js');
const SESSION_PATH = path.join(ROOT, 'functions/api/v1/portal/session.js');
const COMPLIANCE_PATH = path.join(ROOT, 'functions/api/v1/portal/compliance.js');
const VAULT_PATH = path.join(ROOT, 'functions/api/v1/portal/vault.js');

let passed = 0;
let failed = 0;

function check(label, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`  PASS: ${label}`);
  } else {
    failed += 1;
    console.error(`  FAIL: ${label}${detail ? ` -> ${detail}` : ''}`);
  }
}

async function readJson(res) {
  const text = await res.text();
  try {
    return { text, data: JSON.parse(text) };
  } catch {
    return { text, data: null };
  }
}

function makeMockDb(rows = []) {
  let queryCount = 0;
  const boundArgs = [];
  return {
    getQueryCount: () => queryCount,
    getBoundArgs: () => boundArgs,
    prepare(sql) {
      return {
        bind(...args) {
          boundArgs.push({ sql, args });
          return {
            async all() {
              queryCount += 1;
              return { results: rows };
            },
            async first() {
              queryCount += 1;
              return rows[0] || null;
            },
            async run() {
              queryCount += 1;
              return { success: true };
            }
          };
        },
        async all() {
          queryCount += 1;
          return { results: rows };
        }
      };
    }
  };
}

async function makeSignedSessionToken(claims, secret, createHmacSignature) {
  const payloadPart = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const sigPart = await createHmacSignature(payloadPart, secret);
  return `${payloadPart}.${sigPart}`;
}

async function makeAccessJwt(headerExtra, claims, privateKey) {
  const headerPart = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT', ...headerExtra }), 'utf8').toString('base64url');
  const payloadPart = Buffer.from(JSON.stringify(claims), 'utf8').toString('base64url');
  const signingInput = new TextEncoder().encode(`${headerPart}.${payloadPart}`);
  const signature = await crypto.webcrypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, signingInput);
  const sigPart = Buffer.from(signature).toString('base64url');
  return `${headerPart}.${payloadPart}.${sigPart}`;
}

(async () => {
  console.log('\n============================================================');
  console.log('CRAFTEGON PORTAL EDGE SECURITY REGRESSION SUITE');
  console.log('============================================================');

  const shared = await import(pathToFileURL(SHARED_PATH).href);
  const sessionFn = await import(pathToFileURL(SESSION_PATH).href);
  const complianceFn = await import(pathToFileURL(COMPLIANCE_PATH).href);
  const vaultFn = await import(pathToFileURL(VAULT_PATH).href);

  const portalSecret = crypto.randomBytes(32).toString('hex');
  const uploadSecret = crypto.randomBytes(32).toString('hex');
  const nowSec = Math.floor(Date.now() / 1000);

  // 1. Fail-closed 503 when auth env vars are missing or insecure
  console.log('\n[Suite 1] Fail-Closed Unconfigured / Insecure Secret Handling');
  {
    const req = new Request('https://ccs.craftegon.com/api/v1/portal/session', {
      headers: { Authorization: 'Bearer 12345678901' }
    });
    const rSess = await sessionFn.onRequestGet({ request: req, env: {} });
    const jSess = await readJson(rSess);
    check('session {} returns HTTP 503', rSess.status === 503, `got ${rSess.status}`);
    check('session {} sets no-store header', /no-store/i.test(rSess.headers.get('Cache-Control') || ''));
    check('session {} sets nosniff + noindex headers',
      rSess.headers.get('X-Content-Type-Options') === 'nosniff' &&
      rSess.headers.get('X-Robots-Tag') === 'noindex, nofollow');
    check('session {} returns PORTAL_AUTH_NOT_CONFIGURED', jSess.data && jSess.data.code === 'PORTAL_AUTH_NOT_CONFIGURED');

    const rComp = await complianceFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/compliance?entity_id=ENT-ALPHA'),
      env: {}
    });
    const jComp = await readJson(rComp);
    check('compliance {} returns HTTP 503 without sampleMilestones', rComp.status === 503 && !/sampleMilestones|Annual RoC/i.test(jComp.text));

    const rVaultGet = await vaultFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault?entity_id=ENT-ALPHA'),
      env: {}
    });
    const jVaultGet = await readJson(rVaultGet);
    check('vault GET {} returns HTTP 503 without mockVault', rVaultGet.status === 503 && !/Certificate of Incorporation|SAMPLE_TOKEN/i.test(jVaultGet.text));

    const rVaultPost = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity_id: 'ENT-ALPHA' })
      }),
      env: {}
    });
    check('vault POST {} returns HTTP 503', rVaultPost.status === 503);

    const rPlaceholder = await sessionFn.onRequestGet({
      request: req,
      env: { PORTAL_JWT_SECRET: 'craftegon-local-test-jwt-secret-do-not-use-in-prod' }
    });
    check('known placeholder PORTAL_JWT_SECRET rejected with 503', rPlaceholder.status === 503);

    const rShort = await sessionFn.onRequestGet({
      request: req,
      env: { PORTAL_JWT_SECRET: 'short-secret-under-32-chars' }
    });
    check('short PORTAL_JWT_SECRET (<32 chars) rejected with 503', rShort.status === 503);
  }

  // 2. Reject dummy Bearer (>10 chars backdoor), expired, nbf, tampered, spoofed headers
  console.log('\n[Suite 2] Authentication Rejections (401) & Spoof Resistance');
  {
    const env = { PORTAL_JWT_SECRET: portalSecret };

    const rMissing = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session'),
      env
    });
    check('missing Authorization header -> 401', rMissing.status === 401);

    const rDummyBearer = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
        headers: { Authorization: 'Bearer any-string-longer-than-10-chars' }
      }),
      env
    });
    check('arbitrary >10-char Bearer token rejected -> 401', rDummyBearer.status === 401);

    const rSpoofEmail = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
        headers: {
          'Cf-Access-Authenticated-User-Email': 'director@craftegon.com',
          'Cf-Access-Jwt-Assertion': 'eyJhbGciOiJSUzI1NiJ9.eyJlbWFpbCI6ImRpcjJAY3JhZnRlZ29uLmNvbSJ9.forged'
        }
      }),
      env
    });
    check('unverified Cf-Access headers rejected -> 401', rSpoofEmail.status === 401);

    const expiredToken = await makeSignedSessionToken({
      email: 'client@alpha.test',
      role: 'client_admin',
      entity_ids: ['ENT-ALPHA'],
      exp: nowSec - 60
    }, portalSecret, shared.createHmacSignature);
    const rExpired = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
        headers: { Authorization: `Bearer ${expiredToken}` }
      }),
      env
    });
    check('expired HMAC token rejected -> 401', rExpired.status === 401);

    const futureToken = await makeSignedSessionToken({
      email: 'client@alpha.test',
      role: 'client_admin',
      entity_ids: ['ENT-ALPHA'],
      nbf: nowSec + 300,
      exp: nowSec + 600
    }, portalSecret, shared.createHmacSignature);
    const rFuture = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
        headers: { Authorization: `Bearer ${futureToken}` }
      }),
      env
    });
    check('future nbf HMAC token rejected -> 401', rFuture.status === 401);

    const validToken = await makeSignedSessionToken({
      email: 'client@alpha.test',
      role: 'client_admin',
      entity_ids: ['ENT-ALPHA'],
      exp: nowSec + 300
    }, portalSecret, shared.createHmacSignature);
    const parts = validToken.split('.');
    const forgedPayload = Buffer.from(JSON.stringify({
      email: 'client@alpha.test',
      role: 'compliance_officer',
      entity_ids: ['ENT-BETA'],
      exp: nowSec + 300
    }), 'utf8').toString('base64url');
    const rTampered = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
        headers: { Authorization: `Bearer ${forgedPayload}.${parts[1]}` }
      }),
      env
    });
    check('tampered HMAC payload rejected -> 401', rTampered.status === 401);
  }

  // 3. Valid HMAC token: Session, Tenant Isolation (IDOR block), Compliance & Vault
  console.log('\n[Suite 3] Signed Session, Strict Tenant Isolation (IDOR), & Vault Uploads');
  {
    const alphaToken = await makeSignedSessionToken({
      email: 'Founder@Alpha.test',
      role: 'client_admin',
      entity_ids: ['ENT-ALPHA'],
      exp: nowSec + 600
    }, portalSecret, shared.createHmacSignature);
    const authHeaders = { Authorization: `Bearer ${alphaToken}` };

    const rSessOk = await sessionFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret }
    });
    const jSessOk = await readJson(rSessOk);
    check('valid HMAC session returns HTTP 200', rSessOk.status === 200 && jSessOk.data && jSessOk.data.authenticated === true);
    check('session normalizes email & authProvider',
      jSessOk.text.includes('founder@alpha.test') && jSessOk.text.includes('signed_session'));

    const rSessPost = await sessionFn.onRequest({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/session', { method: 'POST', headers: authHeaders })
    });
    check('non-GET on session returns HTTP 405', rSessPost.status === 405);

    const dbDeniedCheck = makeMockDb([{ id: 'should-not-query' }]);
    const rCompIdor = await complianceFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/compliance?entity_id=ENT-BETA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret, DB: dbDeniedCheck }
    });
    check('compliance IDOR (?entity_id=ENT-BETA) returns 403', rCompIdor.status === 403);
    check('compliance IDOR never queries D1 DB', dbDeniedCheck.getQueryCount() === 0);

    const rCompSample = await complianceFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/compliance?entity_id=ENT-SAMPLE', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret, DB: dbDeniedCheck }
    });
    check('compliance ENT-SAMPLE returns 400 INVALID_ENTITY_ID', rCompSample.status === 400);

    const rCompNoDb = await complianceFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/compliance?entity_id=ENT-ALPHA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret }
    });
    check('compliance ENT-ALPHA without env.DB returns 503', rCompNoDb.status === 503);

    const dbAlpha = makeMockDb([{ id: 'm1', entity_id: 'ENT-ALPHA', title: 'AOC-4 Filing', status: 'in_progress' }]);
    const rCompOk = await complianceFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/compliance?entity_id=ENT-ALPHA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret, DB: dbAlpha }
    });
    const jCompOk = await readJson(rCompOk);
    check('compliance ENT-ALPHA with env.DB returns 200', rCompOk.status === 200 && dbAlpha.getQueryCount() === 1 && jCompOk.text.includes('AOC-4 Filing'));

    // Vault GET tests
    const rVaultIdor = await vaultFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault?entity_id=ENT-BETA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret, DB: dbDeniedCheck }
    });
    check('vault GET IDOR (?entity_id=ENT-BETA) returns 403', rVaultIdor.status === 403 && dbDeniedCheck.getQueryCount() === 0);

    const rVaultNoDb = await vaultFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault?entity_id=ENT-ALPHA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret }
    });
    check('vault GET ENT-ALPHA without env.DB returns 503', rVaultNoDb.status === 503);

    const dbVaultAlpha = makeMockDb([{ id: 'd1', entity_id: 'ENT-ALPHA', document_name: 'MOA.pdf' }]);
    const rVaultOk = await vaultFn.onRequestGet({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault?entity_id=ENT-ALPHA', { headers: authHeaders }),
      env: { PORTAL_JWT_SECRET: portalSecret, DB: dbVaultAlpha }
    });
    const jVaultOk = await readJson(rVaultOk);
    check('vault GET ENT-ALPHA with env.DB returns 200', rVaultOk.status === 200 && dbVaultAlpha.getQueryCount() === 1 && jVaultOk.text.includes('MOA.pdf'));

    // Vault POST tests
    const rPostIdor = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-BETA',
          file_name: 'coi.pdf',
          mime_type: 'application/pdf',
          file_size_bytes: 2048
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret, VAULT_BUCKET: {}, VAULT_UPLOAD_SECRET: uploadSecret }
    });
    check('vault POST IDOR (ENT-BETA) returns 403', rPostIdor.status === 403);

    const rPostUnbound = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-ALPHA',
          file_name: 'coi.pdf',
          mime_type: 'application/pdf',
          file_size_bytes: 2048
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret }
    });
    check('vault POST ENT-ALPHA without R2/upload secret returns 503', rPostUnbound.status === 503);

    const rPostBadMime = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-ALPHA',
          file_name: 'payload.exe',
          mime_type: 'application/x-msdownload',
          file_size_bytes: 2048
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret, VAULT_BUCKET: {}, VAULT_UPLOAD_SECRET: uploadSecret }
    });
    check('vault POST rejects executable MIME with 400', rPostBadMime.status === 400);

    const rPostBadName = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-ALPHA',
          file_name: '../secret.pdf',
          mime_type: 'application/pdf',
          file_size_bytes: 2048
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret, VAULT_BUCKET: {}, VAULT_UPLOAD_SECRET: uploadSecret }
    });
    check('vault POST rejects path traversal filename with 400', rPostBadName.status === 400);

    const rPostOversize = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-ALPHA',
          file_name: 'huge.pdf',
          mime_type: 'application/pdf',
          file_size_bytes: 16 * 1024 * 1024
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret, VAULT_BUCKET: {}, VAULT_UPLOAD_SECRET: uploadSecret }
    });
    check('vault POST rejects >15MB file size with 400', rPostOversize.status === 400);

    const rPostOk = await vaultFn.onRequestPost({
      request: new Request('https://ccs.craftegon.com/api/v1/portal/vault', {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: 'ENT-ALPHA',
          file_name: 'coi.pdf',
          mime_type: 'application/pdf',
          file_size_bytes: 2048
        })
      }),
      env: { PORTAL_JWT_SECRET: portalSecret, VAULT_BUCKET: {}, VAULT_UPLOAD_SECRET: uploadSecret }
    });
    const jPostOk = await readJson(rPostOk);
    check('vault POST ENT-ALPHA with R2+secret returns HTTP 200 signed ticket',
      rPostOk.status === 200 &&
      jPostOk.data &&
      jPostOk.data.success === true &&
      !/SAMPLE_TOKEN_EXPIRES_15MIN/i.test(jPostOk.text) &&
      typeof jPostOk.data.upload_ticket === 'string' &&
      jPostOk.data.upload_ticket.includes('.'));
  }

  // 4. Cloudflare Access RS256 JWKS verification
  console.log('\n[Suite 4] Cloudflare Access RS256 JWKS Verification');
  {
    const { publicKey, privateKey } = await crypto.webcrypto.subtle.generateKey(
      {
        name: 'RSASSA-PKCS1-v1_5',
        modulusLength: 2048,
        publicExponent: new Uint8Array([1, 0, 1]),
        hash: 'SHA-256'
      },
      true,
      ['sign', 'verify']
    );
    const publicJwk = await crypto.webcrypto.subtle.exportKey('jwk', publicKey);
    publicJwk.kid = 'cf-test-kid-1';
    publicJwk.use = 'sig';
    publicJwk.alg = 'RS256';

    const teamDomain = 'craftegon-test.cloudflareaccess.com';
    const expectedAud = 'test-access-aud-999';
    const accessEnv = {
      CF_ACCESS_TEAM_DOMAIN: teamDomain,
      CF_ACCESS_AUD: expectedAud
    };

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async (url) => {
      if (String(url) === `https://${teamDomain}/cdn-cgi/access/certs`) {
        return new Response(JSON.stringify({ keys: [publicJwk] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      throw new Error(`Unexpected fetch URL in portal test: ${url}`);
    };

    try {
      const validJwt = await makeAccessJwt(
        { kid: 'cf-test-kid-1' },
        {
          iss: `https://${teamDomain}`,
          aud: [expectedAud],
          email: 'partner@craftegon.com',
          exp: nowSec + 300,
          custom: { entity_ids: ['ENT-ALPHA'] }
        },
        privateKey
      );

      const rAccessOk = await sessionFn.onRequestGet({
        request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
          headers: {
            'Cf-Access-Jwt-Assertion': validJwt,
            'Cf-Access-Authenticated-User-Email': 'partner@craftegon.com'
          }
        }),
        env: accessEnv
      });
      const jAccessOk = await readJson(rAccessOk);
      check('valid RS256 Access JWT passes -> 200',
        rAccessOk.status === 200 &&
        jAccessOk.data &&
        jAccessOk.data.authenticated === true &&
        jAccessOk.text.includes('cloudflare_access_jwks'));

      const rAccessMismatchEmail = await sessionFn.onRequestGet({
        request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
          headers: {
            'Cf-Access-Jwt-Assertion': validJwt,
            'Cf-Access-Authenticated-User-Email': 'spoofed@attacker.test'
          }
        }),
        env: accessEnv
      });
      check('Access JWT with mismatched email header -> 401', rAccessMismatchEmail.status === 401);

      const wrongAudJwt = await makeAccessJwt(
        { kid: 'cf-test-kid-1' },
        {
          iss: `https://${teamDomain}`,
          aud: ['wrong-aud-000'],
          email: 'partner@craftegon.com',
          exp: nowSec + 300
        },
        privateKey
      );
      const rWrongAud = await sessionFn.onRequestGet({
        request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
          headers: { 'Cf-Access-Jwt-Assertion': wrongAudJwt }
        }),
        env: accessEnv
      });
      check('Access JWT with wrong aud rejected -> 401', rWrongAud.status === 401);

      const tamperedJwt = validJwt.slice(0, -4) + 'AAAA';
      const rBadSig = await sessionFn.onRequestGet({
        request: new Request('https://ccs.craftegon.com/api/v1/portal/session', {
          headers: { 'Cf-Access-Jwt-Assertion': tamperedJwt }
        }),
        env: accessEnv
      });
      check('Access JWT with tampered RS256 signature rejected -> 401', rBadSig.status === 401);
    } finally {
      globalThis.fetch = originalFetch;
    }
  }

  // 5. Direct _shared catch-all & static edge rules (_redirects, _headers, dist-public)
  console.log('\n[Suite 5] Edge Routing, Headers, & Build Exclusion');
  {
    const rShared = await shared.onRequest();
    check('_shared catch-all onRequest returns 404', rShared.status === 404);

    const srcRedirects = fs.readFileSync(path.join(ROOT, '_redirects'), 'utf8');
    check('source _redirects blocks /api/v1/portal* (404)', /\/api\/v1\/portal\*\s+\/404\.html\s+404/.test(srcRedirects));
    check('source _redirects blocks /api/v1/portal/* (404)', /\/api\/v1\/portal\/\*\s+\/404\.html\s+404/.test(srcRedirects));

    const srcHeaders = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');
    const apiBlock = (srcHeaders.match(/\/api\/\*\r?\n([\s\S]*?)(?:\r?\n\r?\n|\r?\n\/)/) || [])[1] || '';
    check('source _headers /api/* drops wildcard Access-Control-Allow-Origin', !/Access-Control-Allow-Origin:\s*\*/i.test(apiBlock));
    check('source _headers /api/v1/portal/* sets no-store + noindex',
      srcHeaders.includes('/api/v1/portal/*') &&
      srcHeaders.includes('Cache-Control: no-store, no-cache, must-revalidate') &&
      srcHeaders.includes('X-Robots-Tag: noindex, nofollow'));

    const requireBuilt = process.argv.includes('--built');
    if (fs.existsSync(DIST)) {
      check('dist-public excludes functions/api/v1/portal', !fs.existsSync(path.join(DIST, 'functions/api/v1/portal')));
      check('dist-public keeps functions/api/v1/enquiries.js', fs.existsSync(path.join(DIST, 'functions/api/v1/enquiries.js')));
    } else if (requireBuilt) {
      check('dist-public exists for edge build check', false, 'run npm run build first');
    }
  }

  console.log(`\n------------------------------------------------------------`);
  console.log(`Portal Edge Security Result: ${passed} passed, ${failed} failed`);
  console.log('------------------------------------------------------------\n');
  assert.strictEqual(failed, 0, `${failed} portal edge security assertions failed`);
})().catch((err) => {
  console.error('Portal Edge Security test crashed:', err);
  process.exit(1);
});
