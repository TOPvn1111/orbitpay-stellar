import QRCode from 'qrcode';
import { Keypair, Horizon, TransactionBuilder, Operation, Asset, Memo, Networks, BASE_FEE } from '@stellar/stellar-sdk';
import { makeMemo, validateInvoice, paymentUri, matchPayment, shortKey } from './invoice.js';

const $ = id => document.getElementById(id);
const horizon = new Horizon.Server('https://horizon-testnet.stellar.org');
let current = null;
const saved = JSON.parse(localStorage.getItem('orbitpay-invoices') || '[]');

function renderSaved() {
  $('saved').innerHTML = saved.length ? saved.map(i => `<div class="saved-item"><span><b>${i.title}</b><br><small>${i.amount} XLM · ${i.memo}</small></span><b class="${i.status === 'paid' ? 'success' : ''}">${i.status === 'paid' ? '✅ Paid' : '⏳ Unpaid'}</b></div>`).join('') : '<p class="muted">No saved invoices yet.</p>';
}
async function showInvoice(inv) {
  current = inv;
  const uri = paymentUri(inv);
  const qr = await QRCode.toDataURL(uri, { width: 460, margin: 1 });
  $('heroMemo').textContent = inv.memo;
  $('invoiceBox').innerHTML = `<h3>${inv.title}</h3><p><b>${inv.amount} XLM</b> → ${shortKey(inv.recipient)}</p><img class="qr" src="${qr}" alt="Payment QR"/><p>Memo <code>${inv.memo}</code></p><div class="row"><button class="btn" id="copyUri">Copy payment link</button><button class="btn" id="verify">Verify on Horizon</button><button class="btn" id="receipt">Download receipt</button></div><p id="verifyResult"></p>`;
  $('copyUri').onclick = async () => { await navigator.clipboard.writeText(uri); $('copyUri').textContent = 'Copied ✓'; };
  $('verify').onclick = () => verify(inv);
  $('receipt').onclick = () => downloadReceipt(inv);
}
async function fetchPaymentsWithMemo(recipient) {
  const page = await horizon.payments().forAccount(recipient).order('desc').limit(50).call();
  const out = [];
  for (const p of page.records.filter(x => x.type === 'payment')) {
    const tx = await horizon.transactions().transaction(p.transaction_hash).call();
    out.push({ ...p, memo: tx.memo || '', created_at: tx.created_at });
  }
  return out;
}
async function verify(inv) {
  $('verifyResult').textContent = 'Checking Horizon…';
  try {
    const found = matchPayment(inv, await fetchPaymentsWithMemo(inv.recipient));
    if (!found) { $('verifyResult').textContent = '⏳ No matching payment found yet.'; return null; }
    inv.status = 'paid'; inv.txHash = found.transaction_hash; inv.paidAt = found.created_at;
    const i = saved.findIndex(x => x.memo === inv.memo); if (i >= 0) saved[i] = inv;
    localStorage.setItem('orbitpay-invoices', JSON.stringify(saved)); renderSaved();
    $('verifyResult').innerHTML = `✅ <b>Paid and verified.</b><br><a target="_blank" href="https://stellar.expert/explorer/testnet/tx/${found.transaction_hash}">View transaction on Stellar Expert</a>`;
    return found;
  } catch (e) { $('verifyResult').textContent = `Verification failed: ${e.message}`; return null; }
}
function downloadReceipt(inv) {
  const blob = new Blob([JSON.stringify({ product: 'OrbitPay', network: 'Stellar Testnet', ...inv, explorer: inv.txHash ? `https://stellar.expert/explorer/testnet/tx/${inv.txHash}` : null }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `orbitpay-${inv.memo}.json`; a.click();
}
$('sample').onclick = () => { $('recipient').value = Keypair.random().publicKey(); };
$('make').onclick = async () => {
  const data = { title: $('title').value.trim(), amount: $('amount').value, recipient: $('recipient').value.trim(), status: 'unpaid', createdAt: new Date().toISOString() };
  const err = validateInvoice(data); $('formError').textContent = err; if (err) return;
  data.memo = makeMemo(data.title, data.amount, data.recipient);
  saved.unshift(data); localStorage.setItem('orbitpay-invoices', JSON.stringify(saved)); renderSaved();
  await showInvoice(data);
};
const step = text => { const li = document.createElement('li'); li.textContent = text; $('steps').appendChild(li); };
$('runDemo').onclick = async () => {
  $('runDemo').disabled = true; $('steps').innerHTML = ''; $('proof').innerHTML = '';
  try {
    const payer = Keypair.random(), recipient = Keypair.random();
    step(`Created throwaway payer ${shortKey(payer.publicKey())} and recipient ${shortKey(recipient.publicKey())}`);
    await Promise.all([payer, recipient].map(k => fetch(`https://friendbot.stellar.org?addr=${k.publicKey()}`).then(r => { if (!r.ok) throw new Error('Friendbot funding failed'); })));
    step('Friendbot funded both testnet accounts ✓');
    const inv = { title: 'OrbitPay live demo', amount: '25', recipient: recipient.publicKey(), status: 'unpaid', createdAt: new Date().toISOString() };
    inv.memo = makeMemo(inv.title, inv.amount, inv.recipient);
    saved.unshift(inv); localStorage.setItem('orbitpay-invoices', JSON.stringify(saved)); renderSaved(); await showInvoice(inv);
    step(`Created invoice ${inv.memo} for 25 testnet XLM`);
    const account = await horizon.loadAccount(payer.publicKey());
    const tx = new TransactionBuilder(account, { fee: BASE_FEE, networkPassphrase: Networks.TESTNET })
      .addOperation(Operation.payment({ destination: recipient.publicKey(), asset: Asset.native(), amount: '25' }))
      .addMemo(Memo.text(inv.memo)).setTimeout(60).build();
    tx.sign(payer);
    const result = await horizon.submitTransaction(tx);
    step(`Payment submitted: ${result.hash.slice(0, 16)}…`);
    const found = await verify(inv);
    if (!found) throw new Error('Payment submitted but Horizon verification did not match yet');
    step('Horizon matched recipient + amount + memo ✓');
    $('proof').innerHTML = `<p class="success">✅ Real Stellar Testnet payment verified</p><p><a target="_blank" href="https://stellar.expert/explorer/testnet/tx/${result.hash}">Open explorer proof</a></p><p><small>Recipient public key: ${recipient.publicKey()}</small></p>`;
  } catch (e) { step(`⚠️ ${e.message}`); }
  $('runDemo').disabled = false;
};
renderSaved();
