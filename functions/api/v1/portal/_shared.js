/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE PORTAL AUTH GUARD
 * ==============================================================================
 * Cryptographically verifies portal requests (HMAC-SHA256 session tokens or
 * Cloudflare Access RS256 JWTs against team JWKS + audience) and enforces strict
 * entity-level tenant isolation (fail-closed on missing config or bindings).
 * ==============================================================================
 */

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const KNOWN_INSECURE_SECRETS = new Set([
  'craftegon-local-test-jwt-secret-do-not-use-in-prod',
  'changeme',
  'secret',
  'dev-secret'
]);

const ACCESS_JWKS_CACHE = new Map();
const ACCESS_JWKS_TTL_MS = 5 * 60 * 1000;
const ENTITY_ID_PATTERN = /^[A-Za-z0-9_-]{3,64}$/;

export const NO_STORE_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  'Pragma': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow'
};

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...NO_STORE_HEADERS, ...extraHeaders }
  });
}

function base64UrlToUint8Array(b64u) {
  const padded = String(b64u).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(b64u).length + 3) % 4);
  let bin;
  if (typeof atob === 'function') {
    bin = atob(padded);
  } else {
    bin = Buffer.from(padded, 'base64').toString('binary');
  }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

function parseJsonSafe(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isValidPortalSecret(secret) {
  if (typeof secret !== 'string') return false;
  const trimmed = secret.trim();
  if (trimmed.length < 32) return false;
  if (KNOWN_INSECURE_SECRETS.has(trimmed)) return false;
  if (/^(?:changeme|placeholder|dummy|example|default)[-_]/i.test(trimmed)) return false;
  if (/^(.)\1+$/.test(trimmed)) return false;
  return true;
}

function normalizeTeamDomain(domain) {
  if (typeof domain !== 'string') return '';
  const clean = domain.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '').toLowerCase();
  if (/^[a-z0-9-]+\.cloudflareaccess\.com$/.test(clean)) return clean;
  if (/^[a-z0-9-]+$/.test(clean)) return `${clean}.cloudflareaccess.com`;
  return '';
}

async function verifyHmacSessionToken(token, secret) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;

  const [payloadPart, sigPart] = parts;
  if (!payloadPart || !sigPart) return null;

  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );

  let sigBytes;
  try {
    sigBytes = base64UrlToUint8Array(sigPart);
  } catch {
    return null;
  }

  const validSig = await crypto.subtle.verify('HMAC', key, sigBytes, textEncoder.encode(payloadPart));
  if (!validSig) return null;

  let claims;
  try {
    claims = parseJsonSafe(textDecoder.decode(base64UrlToUint8Array(payloadPart)));
  } catch {
    return null;
  }
  if (!claims || typeof claims !== 'object') return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp) || claims.exp <= nowSec) return null;
  if (claims.nbf !== undefined && (typeof claims.nbf !== 'number' || !Number.isFinite(claims.nbf) || claims.nbf > nowSec)) return null;
  if (claims.iat !== undefined && (typeof claims.iat !== 'number' || !Number.isFinite(claims.iat) || claims.iat > nowSec + 30)) return null;
  if (claims.sub !== undefined && (typeof claims.sub !== 'string' || !claims.sub.trim())) return null;

  const email = typeof claims.email === 'string' ? claims.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;

  const allowedRoles = new Set(['client_admin', 'client_user', 'compliance_officer']);
  const role = allowedRoles.has(claims.role) ? claims.role : 'client_user';
  const entityIds = Array.isArray(claims.entity_ids)
    ? claims.entity_ids.filter(id => typeof id === 'string' && ENTITY_ID_PATTERN.test(id))
    : [];

  return {
    email,
    role,
    entityIds,
    authProvider: 'signed_session',
    expiresAt: new Date(claims.exp * 1000).toISOString()
  };
}

async function getCloudflareAccessJwks(teamDomain) {
  const now = Date.now();
  const cached = ACCESS_JWKS_CACHE.get(teamDomain);
  if (cached && cached.expiresAt > now) {
    return cached.keys;
  }

  const res = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`, {
    headers: { Accept: 'application/json' }
  });
  if (!res.ok) {
    throw new Error(`Access JWKS fetch failed with HTTP ${res.status}`);
  }
  const jwks = await res.json();
  const keys = Array.isArray(jwks && jwks.keys) ? jwks.keys : [];
  if (keys.length > 0) {
    ACCESS_JWKS_CACHE.set(teamDomain, { keys, expiresAt: now + ACCESS_JWKS_TTL_MS });
  }
  return keys;
}

async function verifyCloudflareAccessJwt(jwtToken, teamDomain, expectedAud, headerEmail) {
  const parts = String(jwtToken || '').split('.');
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, sigPart] = parts;
  let header;
  let claims;
  let sigBytes;
  try {
    header = parseJsonSafe(textDecoder.decode(base64UrlToUint8Array(headerPart)));
    claims = parseJsonSafe(textDecoder.decode(base64UrlToUint8Array(payloadPart)));
    sigBytes = base64UrlToUint8Array(sigPart);
  } catch {
    return null;
  }

  if (!header || !claims || header.alg !== 'RS256' || typeof header.kid !== 'string') {
    return null;
  }

  const keys = await getCloudflareAccessJwks(teamDomain);
  const matchingJwk = keys.find(k => k && k.kid === header.kid && k.kty === 'RSA');
  if (!matchingJwk) return null;

  const cryptoKey = await crypto.subtle.importKey(
    'jwk',
    matchingJwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );

  const signingInput = textEncoder.encode(`${headerPart}.${payloadPart}`);
  const validSig = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, sigBytes, signingInput);
  if (!validSig) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof claims.exp !== 'number' || !Number.isFinite(claims.exp) || claims.exp <= nowSec) return null;
  if (claims.nbf !== undefined && (typeof claims.nbf !== 'number' || !Number.isFinite(claims.nbf) || claims.nbf > nowSec)) return null;
  if (claims.iat !== undefined && (typeof claims.iat !== 'number' || !Number.isFinite(claims.iat) || claims.iat > nowSec + 30)) return null;
  if (claims.sub !== undefined && (typeof claims.sub !== 'string' || !claims.sub.trim())) return null;
  if (claims.iss !== `https://${teamDomain}`) return null;

  const audList = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audList.includes(expectedAud)) return null;

  const email = typeof claims.email === 'string' ? claims.email.trim().toLowerCase() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (headerEmail && headerEmail.trim().toLowerCase() !== email) return null;

  const entityIds = Array.isArray(claims.custom && claims.custom.entity_ids)
    ? claims.custom.entity_ids.filter(id => typeof id === 'string' && ENTITY_ID_PATTERN.test(id))
    : [];

  return {
    email,
    role: email.endsWith('@craftegon.com') ? 'compliance_officer' : 'client_admin',
    entityIds,
    authProvider: 'cloudflare_access_jwks',
    expiresAt: new Date(claims.exp * 1000).toISOString()
  };
}

export async function requirePortalSession(request, env) {
  const portalSecret = env && typeof env.PORTAL_JWT_SECRET === 'string' ? env.PORTAL_JWT_SECRET.trim() : '';
  const hasHmacAuth = isValidPortalSecret(portalSecret);

  const accessDomain = normalizeTeamDomain(env && env.CF_ACCESS_TEAM_DOMAIN);
  const accessAud = env && typeof env.CF_ACCESS_AUD === 'string' ? env.CF_ACCESS_AUD.trim() : '';
  const hasAccessAuth = Boolean(accessDomain && accessAud);

  if (!hasHmacAuth && !hasAccessAuth) {
    return {
      ok: false,
      response: jsonResponse({
        authenticated: false,
        code: 'PORTAL_AUTH_NOT_CONFIGURED',
        message: 'Portal edge authentication is disabled in this environment until valid signing keys or Access JWKS are configured.'
      }, 503)
    };
  }

  const accessJwt = request.headers.get('Cf-Access-Jwt-Assertion') || '';
  const accessHeaderEmail = request.headers.get('Cf-Access-Authenticated-User-Email') || '';
  const authHeader = request.headers.get('Authorization') || '';

  let identity = null;

  if (hasAccessAuth && accessJwt) {
    try {
      identity = await verifyCloudflareAccessJwt(accessJwt, accessDomain, accessAud, accessHeaderEmail);
    } catch {
      identity = null;
    }
  }

  if (!identity && hasHmacAuth && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    identity = await verifyHmacSessionToken(bearerToken, portalSecret);
  }

  if (!identity) {
    return {
      ok: false,
      response: jsonResponse({
        authenticated: false,
        code: 'PORTAL_UNAUTHORIZED',
        message: 'Valid verified Cloudflare Access JWT or signed portal session token is required.'
      }, 401)
    };
  }

  return { ok: true, identity };
}

export function validateAndAuthorizeEntity(identity, rawEntityId) {
  const entityId = typeof rawEntityId === 'string' ? rawEntityId.trim() : '';
  if (!entityId || entityId === 'ENT-SAMPLE' || !ENTITY_ID_PATTERN.test(entityId)) {
    return {
      ok: false,
      response: jsonResponse({
        success: false,
        code: 'INVALID_ENTITY_ID',
        message: 'A valid client entity_id query/body identifier is required.'
      }, 400)
    };
  }

  const isOfficer = identity && identity.role === 'compliance_officer';
  const allowedEntities = identity && Array.isArray(identity.entityIds) ? identity.entityIds : [];
  if (!isOfficer && !allowedEntities.includes(entityId)) {
    return {
      ok: false,
      response: jsonResponse({
        success: false,
        code: 'ENTITY_ACCESS_DENIED',
        message: 'Authenticated principal is not authorized for the requested entity.'
      }, 403)
    };
  }

  return { ok: true, entityId };
}

export async function createHmacSignature(payloadB64Url, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, textEncoder.encode(payloadB64Url));
  const bytes = new Uint8Array(sig);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function onRequest() {
  return jsonResponse({ success: false, code: 'NOT_FOUND', message: 'Not Found' }, 404);
}
