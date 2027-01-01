/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE FUNCTION: AI PROXY
 * Endpoint: POST /api/v1/ai/query (aliased at POST /api/chat)
 * ==============================================================================
 * Proxies corporate & regulatory questions via server-side GEMINI_API_KEY with
 * DPDP PII redaction and fail-closed HTTP 503 when unbound so the frontend
 * widget cleanly serves deterministic verified Statutory Guide responses.
 * ==============================================================================
 */

import { isOriginAllowed, getApiCorsHeaders, handleApiPreflight } from '../../_cors.js';

const SYSTEM_INSTRUCTION = [
  'You are Jinu, the AI Corporate & Regulatory Co-Pilot for CraftEgon Corporate Services (CCS), the corporate services division of CraftEgon LLP (LLPIN: ACO-0239).',
  'Advise strictly on Indian corporate, secretarial, RoC/MCA V3, FEMA, IPR/Trade Marks, GST/Income Tax compliance, MSME Udyam, DPIIT Startup India, and Kerala regulatory setup workflows.',
  'Never fabricate statutory section numbers, circular dates, fees, or guaranteed approvals.',
  'When legal or tax representation requires a practicing CA, CS, CWA, or Advocate, note that limitation clearly.'
].join(' ');

function maskServerPii(text) {
  let out = String(text || '');
  let redacted = false;
  if (/\b[A-Z]{5}[0-9]{4}[A-Z]\b/i.test(out)) {
    out = out.replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/gi, '[PAN_REDACTED]');
    redacted = true;
  }
  if (/\b\d{4}\s?\d{4}\s?\d{4}\b/.test(out)) {
    out = out.replace(/\b\d{4}\s?\d{4}\s?\d{4}\b/g, '[AADHAAR_REDACTED]');
    redacted = true;
  }
  if (/(?:\+?91[\-\s]?)?[6-9]\d{9}\b/.test(out)) {
    out = out.replace(/(?:\+?91[\-\s]?)?[6-9]\d{9}\b/g, '[PHONE_REDACTED]');
    redacted = true;
  }
  if (/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/.test(out)) {
    out = out.replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[EMAIL_REDACTED]');
    redacted = true;
  }
  return { text: out, redacted };
}

export async function onRequestOptions({ request }) {
  return handleApiPreflight(request, 'POST, OPTIONS');
}

export async function onRequestPost({ request, env }) {
  const origin = (request.headers.get('Origin') || '').trim();
  const corsHeaders = getApiCorsHeaders(request, 'POST, OPTIONS');

  if (origin && !isOriginAllowed(origin)) {
    return new Response(JSON.stringify({ success: false, code: 'CORS_ORIGIN_DENIED' }), {
      status: 403,
      headers: corsHeaders
    });
  }

  const apiKey = env && typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
  if (!apiKey || apiKey.length < 10) {
    return new Response(JSON.stringify({
      success: false,
      code: 'AI_PROXY_NOT_CONFIGURED',
      fallback: 'guide',
      message: 'Live AI model key is not configured on this edge runtime. Switching to verified Statutory Guide.'
    }), {
      status: 503,
      headers: corsHeaders
    });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ success: false, code: 'INVALID_JSON', message: 'Request body must be valid JSON.' }), {
      status: 400,
      headers: corsHeaders
    });
  }

  const rawPrompt = String((body && (body.prompt || body.query || body.message)) || '').trim();
  if (!rawPrompt || rawPrompt.length > 2000) {
    return new Response(JSON.stringify({
      success: false,
      code: 'INVALID_PROMPT',
      message: 'Prompt must be a non-empty string up to 2000 characters.'
    }), {
      status: 400,
      headers: corsHeaders
    });
  }

  const maskedQuery = maskServerPii(rawPrompt);
  const rawHistory = Array.isArray(body && body.history) ? body.history.slice(-6) : [];
  const contents = rawHistory
    .filter(item => item && typeof item.text === 'string' && item.text.trim())
    .map(item => ({
      role: item.role === 'user' ? 'user' : 'model',
      parts: [{ text: maskServerPii(item.text).text }]
    }));
  contents.push({ role: 'user', parts: [{ text: maskedQuery.text }] });

  const allowedModel = String((env && env.GEMINI_MODEL) || 'gemini-2.0-flash').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(allowedModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        generationConfig: { temperature: 0.25, maxOutputTokens: 750 }
      }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return new Response(JSON.stringify({
        success: false,
        code: 'AI_UPSTREAM_UNAVAILABLE',
        fallback: 'guide',
        message: 'Live AI model returned an upstream error.'
      }), {
        status: 502,
        headers: corsHeaders
      });
    }

    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!reply) {
      return new Response(JSON.stringify({
        success: false,
        code: 'AI_EMPTY_RESPONSE',
        fallback: 'guide'
      }), {
        status: 502,
        headers: corsHeaders
      });
    }

    return new Response(JSON.stringify({
      success: true,
      reply,
      answer: reply,
      content: reply,
      pii_masked: maskedQuery.redacted,
      source: 'cloudflare_gemini_proxy',
      citations: []
    }), {
      status: 200,
      headers: corsHeaders
    });
  } catch {
    clearTimeout(timeoutId);
    return new Response(JSON.stringify({
      success: false,
      code: 'AI_PROXY_TIMEOUT',
      fallback: 'guide'
    }), {
      status: 504,
      headers: corsHeaders
    });
  }
}
