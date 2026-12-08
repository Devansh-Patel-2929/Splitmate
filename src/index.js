const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const recent = new Map();

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

function parseModelJson(value) {
  if (typeof value !== 'string') return value;
  const cleaned = value.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('AI did not return JSON');
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function parseReceipt(request, env) {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!env.AI) return json({ error: 'AI binding is not enabled' }, 503);

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const now = Date.now();
  const record = recent.get(ip) || { start: now, count: 0 };
  if (now - record.start > 60_000) { record.start = now; record.count = 0; }
  record.count += 1;
  recent.set(ip, record);
  if (record.count > 8) return json({ error: 'Please wait a minute before scanning again.' }, 429);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > 18_000) return json({ error: 'Receipt text is empty or too long' }, 400);

  const prompt = `You are converting messy OCR from a restaurant receipt into accurate structured data. Receipts may have any layout, columns may be misaligned, and OCR may merge or split lines. Reconstruct rows using the entire receipt, column headings, repeated patterns, and arithmetic consistency.

TASK 1 — PURCHASED ITEMS
Return ONLY things the customer ordered. Ignore merchant/restaurant name, logo text, address, phone, GSTIN, FSSAI, invoice/order/table numbers, dates, times, cashier/waiter/customer details, headings, subtotal, grand total, amount paid, cash/change/balance, payment method, discounts, promotional messages, and footer text.
For every purchased item return:
- name: clean item name only
- quantity: numeric count, default 1 only when no quantity is printed
- unitPrice: price for ONE unit. This is the critical field; the app calculates line total as quantity × unitPrice.
- category: exactly one of Veg, Non-veg, Drinks, Other.

PRICE RULES (follow carefully):
1. If receipt has columns like Qty | Rate | Amount, use Rate as unitPrice. Amount is the extended line total and must NOT be used as unitPrice.
2. If the row shows quantity and exactly ONE price value, treat that price as unitPrice unless the receipt clearly labels it as a line total / net amount. Example: "Paneer Tikka 2 500" means quantity 2, unitPrice 500, line total 1000.
3. If both rate and extended amount are visible, prefer the rate and verify quantity × rate approximately equals amount.
4. If only a clearly labeled line total is available and quantity is known, divide line total by quantity to get unitPrice.
5. Never multiply quantity into unitPrice. Never put an extended line total into unitPrice.
6. Do not guess a missing price. If the item is clear but price is unreadable, omit it rather than inventing a value.
7. Keep separate rows separate, even if item names repeat. Do not merge duplicate purchases.

TASK 2 — EXTRA CHARGES
Put GST/CGST/SGST/IGST/VAT, service charge, packaging/packing, delivery fee, tip/gratuity and explicit restaurant fees into charges with name and amount. A purchased bottle of water or drink is a Drinks item, not a charge. Do not include subtotal or grand total as a charge.

CATEGORIES
Non-veg includes chicken, mutton, lamb, fish, seafood, prawn, egg and meat dishes. Drinks includes beverages, tea, coffee, juice, soda, water bottles, mocktails and shakes. Other is for uncertain non-food items. Do not classify restaurant fees as items.

Return ONLY valid JSON, no markdown and no explanation, in this exact shape:
{"items":[{"name":"Paneer Tikka","quantity":2,"unitPrice":500,"category":"Veg"}],"charges":[{"name":"GST","amount":45}]}
Use empty arrays when none. Use numeric values, not currency strings.

OCR TEXT (preserve its original line breaks):
${text}`;

  try {
    const result = await env.AI.run(MODEL, {
      messages: [
        { role: 'system', content: 'You are a meticulous receipt data extraction engine. Reconstruct table rows from OCR and obey the unitPrice rules exactly. Never invent values. Return valid JSON only.' },
        { role: 'user', content: prompt }
      ],
      max_tokens: 2200,
      temperature: 0
    });
    const raw = result?.response ?? result?.result?.response ?? result?.output_text;
    const parsed = parseModelJson(raw);
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    const charges = Array.isArray(parsed.charges) ? parsed.charges : [];
    return json({
      items: items.slice(0, 70).map(x => ({
        name: String(x.name || '').trim().slice(0, 70),
        quantity: Math.max(1, Math.min(100, Math.round(Number(x.quantity) || 1))),
        unitPrice: Math.max(0, Number(x.unitPrice) || 0),
        category: ['Veg', 'Non-veg', 'Drinks', 'Other'].includes(x.category) ? x.category : 'Other'
      })).filter(x => x.name && x.unitPrice > 0),
      charges: charges.slice(0, 20).map(x => ({ name: String(x.name || '').trim().slice(0, 50), amount: Math.max(0, Number(x.amount) || 0) })).filter(x => x.name && x.amount > 0)
    });
  } catch (error) {
    return json({ error: 'AI could not parse this receipt. Local OCR results are still available.' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/parse-receipt') return parseReceipt(request, env);
    return env.ASSETS.fetch(request);
  }
};
