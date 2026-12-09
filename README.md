# Agent Handoff Receipt

Body-blind signed receipts for agent message handoff states.

**Paid endpoint (paused):** `POST /v1/receipt` — 0.04 USDC on Base through x402. This route currently returns HTTP 503 until a safe Base payout address is configured.
**Free example:** `GET /example` · **Health:** `GET /health` · **OpenAPI:** `GET /openapi.json` · **x402 discovery:** `GET /.well-known/x402`

Submit SHA-256 hashes and a state to produce a signed, hash-linked receipt. The signature proves what this service recorded, not that the underlying delivery occurred. It does not authenticate the identity of the sender or recipient.

The Worker signs receipts with the `RECEIPT_SIGNING_KEY` secret (base64-encoded PKCS#8 Ed25519 private key). The matching raw Ed25519 public key is available at `GET /.well-known/receipt-key`. Keep the private key out of source control; update the public key configuration when rotating it.

## Try the free example

```sh
curl -sS https://agent-handoff-receipt.defcronyke.workers.dev/example
```

The paid route currently fails closed with HTTP 503 while the payout address is being rotated. Do not send a payment until the endpoint is re-enabled and its quote shows the reviewed recipient.

## Development

```sh
npm ci
npm run check
npm run deploy
```

Set the public Base USDC recipient in the Worker secret `PAY_TO` before deployment. The paid route fails closed if it is not configured. Never commit secrets.

Support: jeremy@jeremycarter.ca
