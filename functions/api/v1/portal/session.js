/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE FUNCTION: PORTAL SESSION
 * Endpoint: GET /api/v1/portal/session
 * ==============================================================================
 * Fail-closed cryptographic session verification (Cloudflare Access RS256 JWKS
 * or HMAC-SHA256 signed session tokens). Rejects arbitrary tokens and unverified headers.
 * ==============================================================================
 */

import { requirePortalSession, jsonResponse } from './_shared.js';

export async function onRequestGet(context) {
  const { request, env } = context;
  const auth = await requirePortalSession(request, env);
  if (!auth.ok) return auth.response;

  return jsonResponse({
    authenticated: true,
    user: {
      email: auth.identity.email,
      role: auth.identity.role,
      entity_ids: auth.identity.entityIds,
      auth_provider: auth.identity.authProvider
    },
    jurisdiction: 'India (MCA / RoC Ernakulam)',
    session_expires: auth.identity.expiresAt,
    timestamp: new Date().toISOString()
  }, 200);
}

export async function onRequest({ request }) {
  return jsonResponse({
    authenticated: false,
    code: 'METHOD_NOT_ALLOWED',
    message: `Method ${request.method} Not Allowed. Expected GET.`
  }, 405);
}
