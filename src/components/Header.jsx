import { useEffect, useState } from 'react';
import { useCart } from '../lib/cart';
import { lockScroll, scrollTo } from '../lib/smooth';
import { CREDIT } from '../data/credit';

export const NAV = [
  ['#collection', 'Коллекция'],
  ['#lookbook', 'Лукбук'],
  ['#about', 'О бренде'],
  ['#delivery', 'Доставка'],
  ['#contacts', 'Контакты'],
];

export function CartIcon({ count, bump }) {
  return (
    <span className="cart-icon">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      {count > 0 && (
        <b key={bump} className="cart-icon__count">
          {count}
        </b>
      )}
    </span>
  );
}

export default function Header() {
  const { count, bump, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.5);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    lockScroll(menu);
    if (!menu) return;
    const esc = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [menu]);

  const go = (e, href) => {
    e.preventDefault();
    setMenu(false);
    setTimeout(() => scrollTo(href), menu ? 350 : 0);
  };

  return (
    <>
      <header className={`header ${solid ? 'is-solid' : ''}`}>
        <a href="#top" className="header__logo glass" onClick={(e) => go(e, '#top')} aria-label="NORDVEIL — наверх">
          NORDVEIL
        </a>
        <nav className="header__nav glass" aria-label="Основное меню">
          {NAV.slice(0, 4).map(([href, label]) => (
            <a key={href} href={href} onClick={(e) => go(e, href)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header__actions">
          <button className="icon-btn glass" onClick={() => setOpen(true)} aria-label={`Корзина, товаров: ${count}`}>
            <CartIcon count={count} bump={bump} />
          </button>
          <button className={`icon-btn glass burger ${menu ? 'is-open' : ''}`} onClick={() => setMenu((m) => !m)} aria-label="Меню" aria-expanded={menu}>
            <i />
            <i />
          </button>
        </div>
      </header>

      <div className={`menu ${menu ? 'is-open' : ''}`} aria-hidden={!menu}>
        <nav className="menu__nav">
          {NAV.map(([href, label], i) => (
            <a key={href} href={href} onClick={(e) => go(e, href)} style={{ transitionDelay: menu ? `${0.08 + i * 0.05}s` : '0s' }} tabIndex={menu ? 0 : -1}>
              <small>0{i + 1}</small>
              {label}
            </a>
          ))}
        </nav>
        <div className="menu__foot">
          <a href="https://t.me/nordveil_shop" target="_blank" rel="noopener" tabIndex={menu ? 0 : -1}>
            Telegram @nordveil_shop
          </a>
          <a href="mailto:hello@nordveil.ru" tabIndex={menu ? 0 : -1}>
            hello@nordveil.ru
          </a>
          <a href={CREDIT.url} target="_blank" rel="noopener" className="menu__credit" tabIndex={menu ? 0 : -1}>
            Сайт сделал <b>{CREDIT.name}</b> ↗
          </a>
        </div>
      </div>
    </>
  );
}
