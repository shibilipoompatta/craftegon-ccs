/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE FUNCTION: HEALTH
 * Endpoint: GET /api/v1/health
 * ==============================================================================
 * Mirrors the public contract of /api/v1/health without exposing secrets or
 * internal environment variables, reporting active edge runtime capabilities.
 * ==============================================================================
 */

import { getApiCorsHeaders, handleApiPreflight } from '../_cors.js';

export async function onRequestOptions({ request }) {
  return handleApiPreflight(request, 'GET, OPTIONS');
}

export async function onRequestGet({ request, env }) {
  const headers = getApiCorsHeaders(request, 'GET, OPTIONS');
  const hasEnquirySink = Boolean(
    env && (
      (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) ||
      env.SLACK_WEBHOOK_URL ||
      env.ALERT_WEBHOOK_URL ||
      env.CRM_WEBHOOK_URL ||
      env.DISCORD_WEBHOOK_URL ||
      env.RESEND_API_KEY ||
      env.ENQUIRIES_KV ||
      env.ENQUIRIES_DB ||
      env.DB
    )
  );
  const hasAiKey = Boolean(env && typeof env.GEMINI_API_KEY === 'string' && env.GEMINI_API_KEY.trim().length >= 10);

  return new Response(JSON.stringify({
    status: 'ok',
    runtime: 'cloudflare-pages',
    capabilities: {
      enquiries: hasEnquirySink,
      ai_proxy: hasAiKey,
      live_search: false
    }
  }), {
    status: 200,
    headers
  });
}
