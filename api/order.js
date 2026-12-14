// Vercel Serverless Function: POST /api/order
// Принимает заказ (или подписку) и пересылает в Telegram.
// Токен бота хранится только на сервере (переменные окружения), в браузер не попадает.
//   TELEGRAM_BOT_TOKEN — токен от @BotFather
//   TELEGRAM_CHAT_ID   — id чата/группы/канала, куда слать заказы

const esc = (s) => String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).slice(0, 300);
const rub = (n) => `${Number(n || 0).toLocaleString('ru-RU')} ₽`;

export function buildMessage(body) {
  if (body.type === 'subscribe') {
    return `📩 <b>Подписка на рассылку</b>\n${esc(body.email)}`;
  }
  const c = body.customer || {};
  const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
  const orderId = Date.now().toString(36).slice(-6).toUpperCase();
  const lines = items.map((i, n) => `${n + 1}. ${esc(i.name)} — ${esc(i.size)} × ${Number(i.qty) || 1} = ${rub(i.price * i.qty)}`);
  const total = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);
  const text = [
    `🧥 <b>Новый заказ NORDVEIL №${orderId}</b>`,
    '',
    ...lines,
    '',
    `<b>Итого: ${rub(total)}</b>`,
    '',
    `👤 ${esc(c.name)}`,
    `📞 ${esc(c.phone)}`,
    `🏙 ${esc(c.city)}`,
    `💬 Связь: ${esc(c.contact)}`,
    c.comment ? `📝 ${esc(c.comment)}` : null,
  ]
    .filter((l) => l !== null)
    .join('\n');
  return { text, orderId };
}

export async function handleOrder(body, env) {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chat = env.TELEGRAM_CHAT_ID;
  if (!body || (body.type !== 'order' && body.type !== 'subscribe')) return { status: 400, json: { ok: false, error: 'bad_request' } };
  if (body.type === 'order' && (!Array.isArray(body.items) || !body.items.length)) return { status: 400, json: { ok: false, error: 'empty' } };

  const built = buildMessage(body);
  const text = typeof built === 'string' ? built : built.text;
  const orderId = typeof built === 'string' ? null : built.orderId;

  if (!token || !chat) {
    // Бот ещё не настроен — в dev показываем заказ в консоли, чтобы можно было тестировать
    console.log('\n[NORDVEIL] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID не заданы. Сообщение:\n' + text.replace(/<[^>]+>/g, '') + '\n');
    return { status: 200, json: { ok: true, orderId, dryRun: true } };
  }

  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!r.ok) {
    console.error('Telegram error', r.status, await r.text().catch(() => ''));
    return { status: 502, json: { ok: false, error: 'telegram' } };
  }
  return { status: 200, json: { ok: true, orderId } };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false });
  }
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = null;
    }
  }
  try {
    const { status, json } = await handleOrder(body, process.env);
    res.status(status).json(json);
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, error: 'server' });
  }
}
