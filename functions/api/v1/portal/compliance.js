/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE FUNCTION: COMPLIANCE MILESTONES
 * Endpoint: GET /api/v1/portal/compliance
 * ==============================================================================
 * Strictly requires verified portal auth + entity authorization + D1 binding.
 * Zero mock/sample leakage on unauthenticated or unconfigured environments.
 * ==============================================================================
 */

import { requirePortalSession, validateAndAuthorizeEntity, jsonResponse } from './_shared.js';

export async function onRequestGet(context) {
  const { request, env } = context;

  const auth = await requirePortalSession(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const entityCheck = validateAndAuthorizeEntity(auth.identity, url.searchParams.get('entity_id'));
  if (!entityCheck.ok) return entityCheck.response;

  if (!env || !env.DB || typeof env.DB.prepare !== 'function') {
    return jsonResponse({
      success: false,
      code: 'PORTAL_DATABASE_NOT_CONFIGURED',
      message: 'Portal compliance database binding is not active in this environment.'
    }, 503);
  }

  try {
    const milestones = await env.DB.prepare(
      'SELECT id, financial_year, form_name, statutory_due_date, status, statutory_challan_amount, filing_srn, udin FROM compliance_milestones WHERE entity_id = ? ORDER BY statutory_due_date ASC'
    ).bind(entityCheck.entityId).all();

    return jsonResponse({
      success: true,
      entity_id: entityCheck.entityId,
      milestones: milestones.results || [],
      regulatory_framework: 'Companies Act, 2013 & MCA V3'
    }, 200);
  } catch (err) {
    console.error('D1 compliance query error:', err.message);
    return jsonResponse({
      success: false,
      code: 'PORTAL_DATABASE_ERROR',
      message: 'Unable to retrieve compliance milestones.'
    }, 500);
  }
}

export async function onRequest({ request }) {
  return jsonResponse({
    success: false,
    code: 'METHOD_NOT_ALLOWED',
    message: `Method ${request.method} Not Allowed. Expected GET.`
  }, 405);
}
