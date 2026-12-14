import { useEffect, useRef, useState } from 'react';
import { SIZE_TABLE, findProduct, formatPrice } from '../data/products';
import { useCart } from '../lib/cart';
import { lockScroll } from '../lib/smooth';

function ZoomImage({ src, alt }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const ref = useRef(null);

  const move = (e) => {
    const r = ref.current.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    const x = ((pt.clientX - r.left) / r.width) * 100;
    const y = ((pt.clientY - r.top) / r.height) * 100;
    setOrigin(`${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`);
  };

  return (
    <div
      ref={ref}
      className={`zoom ${zoom ? 'is-zoomed' : ''}`}
      onClick={(e) => {
        move(e);
        setZoom((z) => !z);
      }}
      onMouseMove={zoom ? move : undefined}
      onMouseLeave={() => setZoom(false)}
      onTouchMove={zoom ? move : undefined}
      role="button"
      aria-label={zoom ? 'Уменьшить' : 'Увеличить фото'}
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setZoom((z) => !z)}
    >
      <img src={src} alt={alt} style={{ transformOrigin: origin }} draggable="false" />
      <span className="zoom__hint">{zoom ? 'Нажмите, чтобы уменьшить' : 'Нажмите для зума'}</span>
    </div>
  );
}

export default function ProductModal({ id, onClose }) {
  const p = findProduct(id);
  const { add, setOpen } = useCart();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(p?.sizes.length === 1 ? p.sizes[0] : null);
  const [hint, setHint] = useState(false);
  const [added, setAdded] = useState(false);
  const [closing, setClosing] = useState(false);

  const close = () => {
    setClosing(true);
    setTimeout(onClose, 380);
  };

  useEffect(() => {
    lockScroll(true);
    const esc = (e) => e.key === 'Escape' && close();
    window.addEventListener('keydown', esc);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', esc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!p) return null;

  const toCart = () => {
    if (!size) {
      setHint(true);
      setTimeout(() => setHint(false), 1400);
      return;
    }
    add({ id: p.id, size });
    setAdded(true);
  };

  return (
    <div className={`modal ${closing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label={p.name}>
      <div className="modal__backdrop" onClick={close} />
      <div className="modal__panel" data-lenis-prevent>
        <button className="modal__close icon-btn" onClick={close} aria-label="Закрыть">
          ✕
        </button>
        <div className="pdp">
          <div className="pdp__gallery">
            <ZoomImage key={img} src={p.images[img]} alt={p.name} />
            <div className="pdp__thumbs">
              {p.images.map((src, i) => (
                <button key={src} className={`pdp__thumb ${i === img ? 'is-active' : ''}`} onClick={() => setImg(i)} aria-label={`Фото ${i + 1}`}>
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div className="pdp__info">
            <h2 className="pdp__title">{p.name}</h2>
            <p className="price price--big">{formatPrice(p.price)}</p>
            <p className="pdp__desc">{p.description}</p>
            <p className="pdp__meta">Цвет: {p.color}</p>

            <div className="pdp__label">
              <span>Размер</span>
            </div>
            <div className={`sizes sizes--lg ${hint ? 'is-hint' : ''}`} role="radiogroup" aria-label="Размер">
              {p.sizes.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} className={`size ${size === s ? 'is-active' : ''}`} onClick={() => setSize(s)}>
                  {s === 'ONE' ? 'One size' : s}
                </button>
              ))}
            </div>

            <button className="btn btn--accent btn--block btn--lg" onClick={toCart}>
              {hint ? 'Выберите размер' : added ? 'Добавлено ✓ Ещё одну?' : 'Добавить в корзину'}
            </button>
            {added && (
              <button
                className="btn btn--ghost btn--block"
                onClick={() => {
                  close();
                  setTimeout(() => setOpen(true), 400);
                }}
              >
                Перейти в корзину
              </button>
            )}

            <details className="acc" open={p.sizes[0] !== 'ONE'}>
              <summary>Таблица размеров</summary>
              <div className="acc__body">
                <table className="size-table">
                  <thead>
                    <tr>{SIZE_TABLE.head.map((h) => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {SIZE_TABLE.rows.map((r) => (
                      <tr key={r[0]} className={r[0] === size ? 'is-active' : ''}>
                        {r.map((c, i) => <td key={i}>{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="muted">Посадка — оверсайз. Если сомневаетесь, напишите нам в Telegram — подберём.</p>
              </div>
            </details>
            <details className="acc">
              <summary>Состав и уход</summary>
              <div className="acc__body">
                <p>{p.composition}</p>
                <p className="muted">{p.care}</p>
              </div>
            </details>
            <details className="acc">
              <summary>Доставка и возврат</summary>
              <div className="acc__body">
                <p>СДЭК по всей России, 2–7 дней. Примерка при получении, возврат 14 дней.</p>
              </div>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
