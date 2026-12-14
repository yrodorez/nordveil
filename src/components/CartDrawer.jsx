import { useEffect, useState } from 'react';
import { useCart } from '../lib/cart';
import { formatPrice } from '../data/products';
import { lockScroll } from '../lib/smooth';
import { CartIcon } from './Header';

const CONTACT = ['Telegram', 'WhatsApp', 'Звонок'];

function OrderForm({ onDone }) {
  const { lines, total, clear } = useCart();
  const [f, setF] = useState({ name: '', phone: '', city: '', contact: 'Telegram', comment: '' });
  const [err, setErr] = useState({});
  const [state, setState] = useState('idle');

  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
    setErr({ ...err, [k]: null });
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Как к вам обращаться?';
    if (f.phone.replace(/\D/g, '').length < 10) er.phone = 'Проверьте номер';
    if (f.city.trim().length < 2) er.city = 'Укажите город';
    setErr(er);
    if (Object.keys(er).length) return;
    setState('sending');
    try {
      const r = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'order',
          customer: f,
          items: lines.map((l) => ({ id: l.id, name: l.product.name, size: l.size, qty: l.qty, price: l.product.price })),
          total,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) throw new Error(data.error || 'fail');
      clear();
      onDone(data.orderId, !!data.dryRun);
    } catch {
      setState('fail');
    }
  };

  return (
    <form className="order" onSubmit={submit} noValidate>
      <h3 className="order__title">Оформление</h3>
      <label className={`field ${err.name ? 'is-err' : ''}`}>
        <span>Имя</span>
        <input value={f.name} onChange={set('name')} autoComplete="name" />
        {err.name && <em>{err.name}</em>}
      </label>
      <label className={`field ${err.phone ? 'is-err' : ''}`}>
        <span>Телефон</span>
        <input value={f.phone} onChange={set('phone')} type="tel" inputMode="tel" placeholder="+7" autoComplete="tel" />
        {err.phone && <em>{err.phone}</em>}
      </label>
      <label className={`field ${err.city ? 'is-err' : ''}`}>
        <span>Город</span>
        <input value={f.city} onChange={set('city')} autoComplete="address-level2" />
        {err.city && <em>{err.city}</em>}
      </label>
      <fieldset className="field">
        <span>Как связаться</span>
        <div className="seg">
          {CONTACT.map((c) => (
            <label key={c} className={`seg__opt ${f.contact === c ? 'is-active' : ''}`}>
              <input type="radio" name="contact" value={c} checked={f.contact === c} onChange={set('contact')} />
              {c}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        <span>Комментарий (необязательно)</span>
        <input value={f.comment} onChange={set('comment')} />
      </label>
      <button className="btn btn--accent btn--block btn--lg" disabled={state === 'sending'}>
        {state === 'sending' ? 'Отправляем…' : `Отправить заказ · ${formatPrice(total)}`}
      </button>
      {state === 'fail' && (
        <p className="order__fail">
          Не удалось отправить заказ. Попробуйте ещё раз или напишите нам в <a href="https://t.me/nordveil_shop">Telegram</a>.
        </p>
      )}
      <p className="muted small">Оплата после подтверждения менеджером. Нажимая кнопку, вы соглашаетесь на обработку персональных данных.</p>
    </form>
  );
}

export default function CartDrawer() {
  const { lines, total, count, open, setOpen, setQty, setSize, remove } = useCart();
  const [step, setStep] = useState('cart'); // cart | form | done
  const [orderId, setOrderId] = useState(null);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    lockScroll(open);
    if (!open) {
      const t = setTimeout(() => step === 'done' && setStep('cart'), 500);
      return () => clearTimeout(t);
    }
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open, step, setOpen]);

  useEffect(() => {
    if (!lines.length && step === 'form') setStep('cart');
  }, [lines.length, step]);

  return (
    <div className={`drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={() => setOpen(false)} />
      <aside className="drawer__panel" role="dialog" aria-modal="true" aria-label="Корзина" data-lenis-prevent>
        <header className="drawer__head">
          <h2>
            {step === 'form' ? (
              <button className="link" onClick={() => setStep('cart')}>
                ← Корзина
              </button>
            ) : (
              <>Корзина {count > 0 && <small>{count}</small>}</>
            )}
          </h2>
          <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Закрыть корзину">
            ✕
          </button>
        </header>

        <div className="drawer__body">
          {step === 'done' ? (
            <div className="drawer__empty">
              <p className="h3">Заказ принят{orderId ? ` · №${orderId}` : ''}</p>
              {demo ? (
                <p className="muted">Это демо-версия сайта: Telegram-бот не подключён, поэтому заказ никуда не отправлен.</p>
              ) : (
                <p className="muted">Менеджер свяжется с вами в течение часа (10:00–21:00 по Калининграду), подтвердит размер и пришлёт ссылку на оплату.</p>
              )}
              <button className="btn btn--ghost" onClick={() => setOpen(false)}>
                Вернуться к коллекции
              </button>
            </div>
          ) : !lines.length ? (
            <div className="drawer__empty">
              <CartIcon count={0} />
              <p className="h3">Пока пусто</p>
              <p className="muted">Добавьте что-нибудь тёплое из коллекции Зима 26.</p>
              <button
                className="btn btn--ghost"
                onClick={() => {
                  setOpen(false);
                  setTimeout(() => document.querySelector('#collection')?.scrollIntoView({ behavior: 'smooth' }), 300);
                }}
              >
                Смотреть коллекцию
              </button>
            </div>
          ) : step === 'form' ? (
            <OrderForm
              onDone={(id, isDemo) => {
                setOrderId(id);
                setDemo(isDemo);
                setStep('done');
              }}
            />
          ) : (
            <ul className="lines">
              {lines.map((l) => (
                <li key={l.key} className="line">
                  <img src={l.product.images[0]} alt="" width="80" height="100" />
                  <div className="line__info">
                    <div className="line__row">
                      <b>{l.product.name}</b>
                      <button className="link muted" onClick={() => remove(l.key)} aria-label={`Удалить ${l.product.name}`}>
                        Удалить
                      </button>
                    </div>
                    <div className="line__row">
                      {l.product.sizes.length > 1 ? (
                        <select className="select" value={l.size} onChange={(e) => setSize(l.key, e.target.value)} aria-label="Размер">
                          {l.product.sizes.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="muted">One size</span>
                      )}
                      <div className="qty">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Меньше">−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Больше">+</button>
                      </div>
                    </div>
                    <span className="price">{formatPrice(l.product.price * l.qty)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {step === 'cart' && lines.length > 0 && (
          <footer className="drawer__foot">
            <div className="drawer__total">
              <span>Итого</span>
              <b className="price">{formatPrice(total)}</b>
            </div>
            <p className="muted small">{total >= 15000 ? 'Доставка СДЭК — бесплатно' : `До бесплатной доставки: ${formatPrice(15000 - total)}`}</p>
            <button className="btn btn--accent btn--block btn--lg" onClick={() => setStep('form')}>
              Оформить заказ
            </button>
          </footer>
        )}
      </aside>
    </div>
  );
}
