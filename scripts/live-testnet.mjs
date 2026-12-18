import { Keypair, Horizon, TransactionBuilder, Operation, Asset, Memo, Networks, BASE_FEE } from '@stellar/stellar-sdk';
import { makeMemo, matchPayment } from '../src/invoice.js';
const horizon = new Horizon.Server('https://horizon-testnet.stellar.org');
const payer = Keypair.random(), recipient = Keypair.random();
for (const k of [payer, recipient]) {
  const r = await fetch(`https://friendbot.stellar.org?addr=${k.publicKey()}`);
  if (!r.ok) throw new Error(`Friendbot failed: ${r.status}`);
}
const invoice = { title: 'OrbitPay evidence', amount: '25', recipient: recipient.publicKey() };
invoice.memo = makeMemo(invoice.title, invoice.amount, invoice.recipient);
const account = await horizon.loadAccount(payer.publicKey());
const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
  .addOperation(Operation.payment({ destination: recipient.publicKey(), asset: Asset.native(), amount: '25' }))
  .addMemo(Memo.text(invoice.memo)).setTimeout(60).build();
tx.sign(payer);
const result = await horizon.submitTransaction(tx);
const page = await horizon.payments().forAccount(recipient.publicKey()).order('desc').limit(10).call();
const payments = [];
for (const p of page.records.filter(x => x.type === 'payment')) {
  const t = await horizon.transactions().transaction(p.transaction_hash).call();
  payments.push({ ...p, memo: t.memo || '' });
}
const found = matchPayment(invoice, payments);
if (!found) throw new Error('Horizon verification failed');
console.log(JSON.stringify({ network: 'Stellar Testnet', payer: payer.publicKey(), recipient: recipient.publicKey(), amount: '25 XLM', memo: invoice.memo, txHash: result.hash, explorer: `https://stellar.expert/explorer/testnet/tx/${result.hash}`, verified: true }, null, 2));
