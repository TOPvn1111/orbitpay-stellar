# OrbitPay — Stellar payment links with verifiable receipts

![OrbitPay banner](docs/banner.svg)

OrbitPay helps creators, freelancers and small teams request XLM with a payment link and QR code, then verify payment directly from Stellar Horizon. Every invoice carries a unique memo; OrbitPay only marks it paid when recipient, native XLM amount and memo all match on-chain.

**Built for Stellar Hacks: Full Orbit.**

## Why it matters

Freelancers still prove payment with screenshots. Screenshots can be edited, cropped or reused. OrbitPay turns a Stellar payment into a portable receipt: invoice memo + transaction hash + explorer link. The client, creator and accountant can independently verify the same record.

## What works today

- Create an invoice with title, XLM amount and any Stellar public key.
- Generate a unique `ORB-XXXXXXXX` memo that fits Stellar's text-memo limit.
- Generate a SEP-7 `web+stellar:pay` URI and QR code.
- Verify payment through Horizon by matching recipient, native asset, amount and memo.
- Export a JSON receipt with transaction hash and Stellar Expert explorer link.
- Save invoices locally in the browser.
- One-click live Testnet demo: creates two throwaway accounts, funds them with Friendbot, sends a real Testnet XLM payment, then verifies it through Horizon.
- No secret key is requested for normal invoices. Demo secret keys exist only in memory and are discarded.

## Run locally

Requirements: Node.js 20+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, then click **Run full payment + verification**.

Production build:

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
npm run test:live
```

- `npm test` runs unit tests for memo generation, invoice validation, SEP-7 URI creation and payment matching.
- `npm run test:live` creates throwaway Testnet accounts, funds them with Friendbot, submits a 25 XLM Testnet payment and verifies it through Horizon. It prints payer/recipient public keys, memo, transaction hash and explorer URL. It never prints secret keys.

## Architecture

```text
Creator ── invoice + unique memo ──▶ OrbitPay UI
                                      │ SEP-7 URI + QR
Client wallet ── XLM payment ────────▶ Stellar Testnet
                                      │
OrbitPay ◀── payments + memo ──────── Horizon
   │
   └── JSON receipt + explorer proof
```

- `src/invoice.js` — pure invoice, memo, URI and matching logic.
- `src/main.js` — browser UI, Horizon verification and live Testnet demo.
- `scripts/live-testnet.mjs` — reproducible end-to-end Testnet evidence script.
- `src/invoice.test.js` — unit tests.

## Security model

- Normal invoice creation needs only a public key (`G...`).
- OrbitPay never asks for a mainnet secret key, seed phrase or wallet password.
- The one-click demo uses throwaway Testnet keypairs generated in the browser; secrets are never stored, logged or transmitted.
- Payment status is derived from Horizon, not from user input or screenshots.
- Current demo is Testnet-only. Mainnet use requires a separate security review, wallet integration and compliance review.

## Honest limitations

- Verification currently checks recent native XLM payments for the recipient account.
- Issued assets, path payments, claimable balances and Soroban contract escrow are roadmap items, not claimed as shipped.
- Invoices are stored in browser local storage; there is no account system or cloud sync yet.
- A payment above the invoice amount is accepted as paid; partial-payment accounting is not implemented yet.

## Roadmap

1. Freighter / Stellar Wallets Kit integration.
2. Issued stablecoin support with trustline checks.
3. Partial payments, refunds and invoice expiry.
4. Soroban escrow for milestone-based freelance work.
5. Accountant export (CSV) and team workspaces.

## Team

OrbitPay is built by Nguyen Van Dung (TOPvn), a Vietnam-based solo builder focused on practical crypto payment and verification tools. Previous shipped hackathon work includes GenProof, an AI quest verifier on GenLayer, and VeilPay Creator, a private creator payout prototype for the BNB Chain Privacy Hackathon.

## License

MIT

## Live demo and verified Testnet evidence
- Demo: https://topvn1111.github.io/orbitpay-stellar/
- Verified 25 XLM Testnet payment (memo `ORB-8F8BCD80`): https://stellar.expert/explorer/testnet/tx/4e5ecac1a460b22abe09a51eb456ccb8169b8eec7ff7bb9ea90f749c6e7a5599
