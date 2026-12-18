# Stellar Hacks: Full Orbit — Submission Pack

## Project name
OrbitPay — Stellar payment links with verifiable receipts

## One-liner
Create an XLM payment link and QR code, then prove payment directly from Stellar Horizon — no screenshots.

## Problem
Creators and freelancers prove payment with screenshots that can be edited or reused. Clients and accountants need a receipt they can independently verify.

## Solution
OrbitPay creates an invoice with a unique memo, generates a SEP-7 payment URI and QR code, then queries Horizon and only marks the invoice paid when recipient, native XLM amount and memo match. The result is a JSON receipt with transaction hash and explorer link.

## What judges can test in 60 seconds
1. Open the demo.
2. Click **Run full payment + verification**.
3. Watch OrbitPay create and fund two throwaway Testnet accounts.
4. See a real 25 XLM Testnet payment submitted.
5. See Horizon verification and open the Stellar Expert transaction proof.

## Stellar integration
- Stellar JavaScript SDK
- Horizon Testnet payments and transactions APIs
- Friendbot for throwaway demo accounts
- SEP-7 payment URI
- Native XLM payment with text memo

## Security
Normal invoices need only a public key. OrbitPay never asks for a mainnet secret key. Demo secrets are generated in memory, never stored or logged, and only control throwaway Testnet accounts.

## Honest scope
Shipped: invoice creation, QR/SEP-7 URI, Horizon verification, local invoice storage, JSON receipt, live Testnet demo, unit tests and a reproducible live-evidence script.
Not claimed: mainnet readiness, issued-asset support, escrow, cloud accounts, traction, partners or revenue.

## Links to fill before submission
- Demo: TODO after GitHub Pages deploy
- Repository: TODO after GitHub publish
- Video: TODO after upload
- Testnet evidence tx: TODO after running demo in browser / `npm run test:live` on an unrestricted network

## Team introduction
Nguyen Van Dung (TOPvn) is a Vietnam-based solo builder creating practical crypto payment and verification tools. OrbitPay was built end-to-end for Stellar Hacks: Full Orbit, with a focus on a working Testnet flow judges can verify themselves.

## Filled links (2026-12-18)
- Demo: https://topvn1111.github.io/orbitpay-stellar/
- Repository: https://github.com/TOPvn1111/orbitpay-stellar
- Testnet evidence tx: 4e5ecac1a460b22abe09a51eb456ccb8169b8eec7ff7bb9ea90f749c6e7a5599
- Explorer: https://stellar.expert/explorer/testnet/tx/4e5ecac1a460b22abe09a51eb456ccb8169b8eec7ff7bb9ea90f749c6e7a5599
- Video: pending 90-second pitch video
