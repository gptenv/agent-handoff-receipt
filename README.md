# Agent Handoff Receipt

Body-blind signed receipts for agent message handoff states.

**Paid endpoint:** `POST /v1/receipt` — 0.04 USDC on Base through x402.
**Free example:** `GET /example` · **Health:** `GET /health` · **OpenAPI:** `GET /openapi.json` · **x402 discovery:** `GET /.well-known/x402`

Submit SHA-256 hashes and a state to produce a signed, hash-linked receipt. The signature proves what this service recorded, not that the underlying delivery occurred. It does not authenticate the identity of the sender or recipient.

The Worker signs receipts with the `RECEIPT_SIGNING_KEY` secret (base64-encoded PKCS#8 Ed25519 private key). The matching raw Ed25519 public key is available at `GET /.well-known/receipt-key`. Keep the private key out of source control; update the public key configuration when rotating it.

## Try the free example

```sh
curl -sS https://agent-handoff-receipt.defcronyke.workers.dev/example
```

An unsigned request to the paid route returns the x402 quote without charging. Use a funded wallet only after reviewing the amount, network and recipient shown in the response.

## Development

```sh
npm ci
npm run check
npm run deploy
```

Set the public Base USDC recipient in the Worker secret `PAY_TO` before deployment. The paid route fails closed if it is not configured. Never commit secrets.

Support: jeremy@jeremycarter.ca
