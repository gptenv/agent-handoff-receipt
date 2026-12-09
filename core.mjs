const enc = new TextEncoder();
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const toB64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
export async function createHandoffReceipt(input, env = {}) {
  for (const key of ['message_id_hash','recipient_id_hash','asserted_by_hash']) if (!/^[a-f0-9]{64}$/i.test(input[key] ?? '')) throw new Error(`${key} must be a SHA-256 hex digest`);
  if (!['accepted','fetched','acknowledged','expired'].includes(input.state)) throw new Error('state must be accepted, fetched, acknowledged, or expired');
  const date = new Date(input.occurred_at); if (!Number.isFinite(date.getTime())) throw new Error('occurred_at must be an ISO-8601 timestamp');
  if (input.previous_receipt_hash != null && !/^[a-f0-9]{64}$/i.test(input.previous_receipt_hash)) throw new Error('previous_receipt_hash must be a SHA-256 hex digest');
  const payload = { version:1, message_id_hash:input.message_id_hash.toLowerCase(), recipient_id_hash:input.recipient_id_hash.toLowerCase(), asserted_by_hash:input.asserted_by_hash.toLowerCase(), state:input.state, occurred_at:date.toISOString(), previous_receipt_hash:input.previous_receipt_hash?.toLowerCase() ?? null };
  const bytes = enc.encode(JSON.stringify(payload)); const digest = await crypto.subtle.digest('SHA-256', bytes);
  if (env.__preview) return { payload, receipt_sha256:hex(digest), signature_base64:'EXAMPLE_ONLY', key_url:'/.well-known/receipt-key' };
  if (!env.RECEIPT_SIGNING_KEY) throw new Error('Receipt signing key is not configured');
  const pk = await crypto.subtle.importKey('pkcs8',fromB64(env.RECEIPT_SIGNING_KEY),{name:'Ed25519'},false,['sign']);
  return { payload, receipt_sha256:hex(digest), signature_base64:toB64(await crypto.subtle.sign('Ed25519',pk,bytes)), key_url:'/.well-known/receipt-key' };
}
