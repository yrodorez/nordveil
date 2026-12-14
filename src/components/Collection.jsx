import { useMemo, useState } from 'react';
import { CATEGORIES, PRODUCTS, formatPrice } from '../data/products';
import { useCart } from '../lib/cart';

function ProductCard({ p, onOpen, i }) {
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : null);
  const [hint, setHint] = useState(false);
  const [added, setAdded] = useState(false);

  const toCart = () => {
    if (!size) {
      setHint(true);
      setTimeout(() => setHint(false), 1400);
      return;
    }
    add({ id: p.id, size });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="card" style={{ "--i": i }}>
      <a
        href={`#/product/${p.id}`}
        className="card__media"
        data-cursor="view"
        onClick={(e) => {
          e.preventDefault();
          onOpen(p.id);
        }}
        aria-label={`Смотреть ${p.name}`}
      >
        <img src={p.images[0]} alt={p.name} loading="lazy" decoding="async" width="900" height="1125" />
        <img src={p.images[1]} alt="" loading="lazy" decoding="async" width="900" height="1125" className="card__alt" />
      </a>
      <div className="card__body">
        <div className="card__row">
          <h3 className="card__title">{p.name}</h3>
          <span className="price">{formatPrice(p.price)}</span>
        </div>
        <div className={`sizes ${hint ? 'is-hint' : ''}`} role="radiogroup" aria-label="Размер">
          {p.sizes.map((s) => (
            <button key={s} role="radio" aria-checked={size === s} className={`size ${size === s ? 'is-active' : ''}`} onClick={() => setSize(s)}>
              {s === 'ONE' ? 'One size' : s}
            </button>
          ))}
        </div>
        <button className={`btn btn--accent btn--block ${added ? 'is-added' : ''}`} onClick={toCart}>
          {added ? 'Добавлено ✓' : hint ? 'Выберите размер' : 'В корзину'}
        </button>
      </div>
    </article>
  );
}

export default function Collection({ onOpen }) {
  const [cat, setCat] = useState('all');
  const list = useMemo(() => (cat === 'all' ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat)), [cat]);

  return (
    <section className="section collection" id="collection" data-inview>
      <div className="section__head">
        <p className="eyebrow">Коллекция Зима 26</p>
        <h2 className="h2">Слои для северного города</h2>
      </div>
      <div className="filters" role="tablist" aria-label="Категории">
        {CATEGORIES.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} className={`chip ${cat === c.id ? 'is-active' : ''}`} onClick={() => setCat(c.id)}>
            {c.label}
            <small>{c.id === 'all' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === c.id).length}</small>
          </button>
        ))}
      </div>
      <div className="grid" key={cat}>
        {list.map((p, i) => (
          <ProductCard key={p.id} p={p} i={i} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
