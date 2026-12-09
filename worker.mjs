import { createProductWorker } from './product-worker.mjs';
import { createHandoffReceipt } from './core.mjs';

const example = {
  message_id_hash: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  recipient_id_hash: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  asserted_by_hash: 'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
  state: 'acknowledged',
  occurred_at: '2026-12-01T12:00:00.000Z',
};
const exampleResult = {
  payload: { version: 1, ...example, occurred_at: '2026-12-01T12:00:00.000Z', previous_receipt_hash: null },
  receipt_sha256: '028c15e2c684117535f8130ea0969e1757c3ec6effc16abfb9ef8465708974a4',
  signature_base64: 'EXAMPLE_ONLY',
  key_url: '/.well-known/receipt-key',
};

const app = createProductWorker({
  operationId: 'create_agent_handoff_receipt',
  name: 'Agent Handoff Receipt',
  path: '/v1/receipt',
  description: 'Create a body-blind, hash-linked signed receipt for an asserted agent message handoff state.',
  price: '0.04',
  example,
  exampleResult,
  schema: { type: 'object', required: ['message_id_hash', 'recipient_id_hash', 'asserted_by_hash', 'state', 'occurred_at'], properties: {
    message_id_hash: { type: 'string', pattern: '^[a-fA-F0-9]{64}$' },
    recipient_id_hash: { type: 'string', pattern: '^[a-fA-F0-9]{64}$' },
    asserted_by_hash: { type: 'string', pattern: '^[a-fA-F0-9]{64}$' },
    state: { type: 'string', enum: ['accepted', 'fetched', 'acknowledged', 'expired'] },
    occurred_at: { type: 'string', format: 'date-time' },
    previous_receipt_hash: { type: 'string', pattern: '^[a-fA-F0-9]{64}$' },
  }, additionalProperties: false },
  run: createHandoffReceipt,
  privacy: 'Submit hashes and state only; do not include message bodies or personal data. The signature proves this service recorded the supplied assertion, not that delivery occurred.',
});

const baseFetch = app.fetch.bind(app);
app.get('/.well-known/receipt-key', c => c.json({
  algorithm: 'Ed25519',
  key_id: 'agent-handoff-receipt-2026-12-v1',
  public_key_base64: c.env.RECEIPT_PUBLIC_KEY ?? null,
  signed_field_order: ['version', 'message_id_hash', 'recipient_id_hash', 'asserted_by_hash', 'state', 'occurred_at', 'previous_receipt_hash'],
}));
export default { fetch: baseFetch };
