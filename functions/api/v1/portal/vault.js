/**
 * ==============================================================================
 * CRAFTEGON CORPORATE SERVICES (CCS) - CLOUDFLARE PAGES EDGE FUNCTION: ENCRYPTED VAULT HANDLER
 * Endpoint: GET, POST /api/v1/portal/vault
 * ==============================================================================
 * Strictly requires verified portal auth + entity ownership + active D1/R2 bindings.
 * Zero unauthenticated IDOR queries and zero sample/placeholder vault URLs.
 * ==============================================================================
 */

import { requirePortalSession, validateAndAuthorizeEntity, createHmacSignature, jsonResponse } from './_shared.js';

const ALLOWED_CATEGORIES = new Set([
  'ALL',
  'INCORPORATION_DOSSIER',
  'MOA_AOA',
  'ROC_CHALLAN_RECEIPT',
  'TAX_FILING',
  'AGREEMENT'
]);

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg'
]);

export async function onRequestGet(context) {
  const { request, env } = context;

  const auth = await requirePortalSession(request, env);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const entityCheck = validateAndAuthorizeEntity(auth.identity, url.searchParams.get('entity_id'));
  if (!entityCheck.ok) return entityCheck.response;

  const category = (url.searchParams.get('category') || 'ALL').trim().toUpperCase();
  if (!ALLOWED_CATEGORIES.has(category)) {
    return jsonResponse({
      success: false,
      code: 'INVALID_CATEGORY',
      message: 'Unsupported vault document category filter.'
    }, 400);
  }

  if (!env || !env.DB || typeof env.DB.prepare !== 'function') {
    return jsonResponse({
      success: false,
      code: 'VAULT_DATABASE_NOT_CONFIGURED',
      message: 'Vault metadata database binding is not active in this environment.'
    }, 503);
  }

  try {
    let query = 'SELECT id, document_category, file_name, file_size_bytes, mime_type, created_at FROM vault_documents WHERE entity_id = ?';
    const params = [entityCheck.entityId];

    if (category !== 'ALL') {
      query += ' AND document_category = ?';
      params.push(category);
    }
    query += ' ORDER BY created_at DESC LIMIT 50';

    const results = await env.DB.prepare(query).bind(...params).all();
    return jsonResponse({
      success: true,
      entity_id: entityCheck.entityId,
      documents: results.results || []
    }, 200);
  } catch (err) {
    console.error('D1 vault query failed:', err.message);
    return jsonResponse({
      success: false,
      code: 'VAULT_DATABASE_ERROR',
      message: 'Unable to retrieve vault documents.'
    }, 500);
  }
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const auth = await requirePortalSession(request, env);
  if (!auth.ok) return auth.response;

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({
      success: false,
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.'
    }, 400);
  }

  const entityCheck = validateAndAuthorizeEntity(auth.identity, body && body.entity_id);
  if (!entityCheck.ok) return entityCheck.response;

  const fileName = String((body && body.file_name) || '').trim();
  const mimeType = String((body && body.mime_type) || '').trim().toLowerCase();
  const sizeBytes = Number((body && body.file_size_bytes) || 0);

  if (!fileName || fileName.length > 180 || /[\\/:\*\?"<>\|]/.test(fileName)) {
    return jsonResponse({
      success: false,
      code: 'INVALID_FILE_NAME',
      message: 'Invalid document filename.'
    }, 400);
  }
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(mimeType)) {
    return jsonResponse({
      success: false,
      code: 'UNSUPPORTED_MIME_TYPE',
      message: 'Only PDF, PNG, and JPEG files are permitted.'
    }, 400);
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > 15 * 1024 * 1024) {
    return jsonResponse({
      success: false,
      code: 'INVALID_FILE_SIZE',
      message: 'File size must be between 1 byte and 15 MB.'
    }, 400);
  }

  const uploadSecret = env && typeof env.VAULT_UPLOAD_SECRET === 'string' ? env.VAULT_UPLOAD_SECRET.trim() : '';
  if (!env || !env.VAULT_BUCKET || uploadSecret.length < 32) {
    return jsonResponse({
      success: false,
      code: 'VAULT_STORAGE_NOT_CONFIGURED',
      message: 'Encrypted R2 vault bucket and signing secret are not configured in this environment.'
    }, 503);
  }

  const rand = crypto.getRandomValues(new Uint8Array(8));
  const uploadId = Array.from(rand, b => b.toString(16).padStart(2, '0')).join('');
  const exp = Math.floor(Date.now() / 1000) + 900;
  const ticketPayload = typeof Buffer !== 'undefined'
    ? Buffer.from(JSON.stringify({ entity_id: entityCheck.entityId, upload_id: uploadId, file_name: fileName, mime_type: mimeType, exp })).toString('base64url')
    : btoa(JSON.stringify({ entity_id: entityCheck.entityId, upload_id: uploadId, file_name: fileName, mime_type: mimeType, exp })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sig = await createHmacSignature(ticketPayload, uploadSecret);

  return jsonResponse({
    success: true,
    entity_id: entityCheck.entityId,
    upload_id: uploadId,
    upload_ticket: `${ticketPayload}.${sig}`,
    expires_in_seconds: 900
  }, 200);
}

export async function onRequest({ request }) {
  return jsonResponse({
    success: false,
    code: 'METHOD_NOT_ALLOWED',
    message: `Method ${request.method} Not Allowed. Expected GET or POST.`
  }, 405);
}
