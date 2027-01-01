/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE CORS HELPER
 * ==============================================================================
 */

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://ccs.craftegon.com',
  'https://craftegon.com',
  'https://www.craftegon.com',
  'http://localhost:8080',
  'http://localhost:3000',
  'http://127.0.0.1:8080'
]);

const PROJECT_PAGES_DEV_HOST = /^(?:[a-z0-9-]+\.)?craftegon-ccs[a-z0-9-]*\.pages\.dev$/i;
const CRAFTEGON_SUBDOMAIN_HOST = /^[a-z0-9-]+\.craftegon\.com$/i;

export function isOriginAllowed(origin) {
  if (!origin) return true;
  if (ALLOWED_EXACT_ORIGINS.has(origin)) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'https:') return false;
    return PROJECT_PAGES_DEV_HOST.test(parsed.hostname) || CRAFTEGON_SUBDOMAIN_HOST.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function getApiCorsHeaders(request, methods = 'POST, OPTIONS') {
  const origin = (request.headers.get('Origin') || '').trim();
  const allowed = Boolean(origin && isOriginAllowed(origin));

  const headers = {
    'Vary': 'Origin',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    'Content-Type': 'application/json; charset=utf-8'
  };

  if (allowed) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = methods;
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With';
    headers['Access-Control-Max-Age'] = '86400';
  }

  return headers;
}

export function handleApiPreflight(request, methods = 'POST, OPTIONS') {
  const origin = (request.headers.get('Origin') || '').trim();
  if (origin && !isOriginAllowed(origin)) {
    return new Response(JSON.stringify({ success: false, code: 'CORS_ORIGIN_DENIED' }), {
      status: 403,
      headers: getApiCorsHeaders(request, methods)
    });
  }
  return new Response(null, {
    status: 204,
    headers: getApiCorsHeaders(request, methods)
  });
}

export async function onRequest() {
  return new Response(JSON.stringify({ success: false, code: 'NOT_FOUND', message: 'Not Found' }), {
    status: 404,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
}
