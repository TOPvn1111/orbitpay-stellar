export function makeMemo(title, amount, recipient) {
  const seed = `${title}|${amount}|${recipient}|${Date.now()}|${Math.random()}`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return `ORB-${(h >>> 0).toString(16).toUpperCase().padStart(8, '0')}`;
}
export function validateInvoice({ title, amount, recipient }) {
  if (!title?.trim()) return 'Title is required';
  if (!/^G[A-Z2-7]{55}$/.test(recipient || '')) return 'Recipient must be a Stellar public key (G...)';
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0 || n > 1000000) return 'Amount must be between 0 and 1,000,000 XLM';
  if (!/^\d+(\.\d{1,7})?$/.test(String(amount))) return 'Amount supports up to 7 decimal places';
  return '';
}
export function paymentUri(invoice) {
  const p = new URLSearchParams({ destination: invoice.recipient, amount: String(invoice.amount), memo: invoice.memo, memo_type: 'MEMO_TEXT', msg: invoice.title });
  return `web+stellar:pay?${p.toString()}`;
}
export function matchPayment(invoice, payments) {
  return payments.find(p => p.to === invoice.recipient && p.asset_type === 'native' && Number(p.amount) >= Number(invoice.amount) && p.memo === invoice.memo) || null;
}
export const shortKey = k => k ? `${k.slice(0, 6)}…${k.slice(-6)}` : '';
