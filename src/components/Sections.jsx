import { useState } from 'react';
import { CREDIT } from '../data/credit';

const VALUES = [
  {
    n: '01',
    t: 'Качественные ткани',
    d: 'Шерсть, плотный хлопок и мембраны, которые держат ветер с залива. Тестируем каждую ткань зимой на побережье.',
  },
  {
    n: '02',
    t: 'Малые тиражи',
    d: 'Не больше 200 единиц каждой модели. Не перепроизводим и не устраиваем распродаж-однодневок.',
  },
  {
    n: '03',
    t: 'Шьём в России',
    d: 'Лекала — в Калининграде, пошив — на небольших производствах, с которыми работаем лично.',
  },
];

export function About() {
  return (
    <section className="section about" id="about">
      <div className="about__intro" data-reveal>
        <p className="eyebrow">О бренде</p>
        <h2 className="h2">Мы выросли там, где погода — часть характера</h2>
      </div>
      <div className="about__text" data-reveal>
        <p>
          NORDVEIL появился в Калининграде, между заливом и открытым морем. Здесь ветер меняется трижды за день, туман приходит без
          предупреждения, а прогулка по набережной — это ритуал, а не маршрут.
        </p>
        <p className="muted">
          Мы делаем одежду, в которой спокойно в любую погоду: простые формы, честные ткани и посадка, которая не мешает двигаться.
          Без логотипов на полспины — только северный город и вы.
        </p>
      </div>
      <ol className="values">
        {VALUES.map((v, i) => (
          <li key={v.n} className="value" data-reveal style={{ '--d': `${i * 0.12}s` }}>
            <span className="value__n">{v.n}</span>
            <h3 className="value__t">{v.t}</h3>
            <p className="value__d">{v.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const REVIEWS = [
  { name: 'Анна, Калининград', item: 'Пальто «Шторм», M', text: 'Носила всю зиму на набережной в Зеленоградске — ветер не продувает, форма держится. Сидит ровно так, как на фото.' },
  { name: 'Илья, Санкт-Петербург', item: 'Пуховик «Куршская коса», L', text: 'Пришёл за 3 дня СДЭКом. Тёплый, но не «надутый», капюшон отлично держит форму. Буду брать худи.' },
  { name: 'Мария, Москва', item: 'Свитер «Дюна», S', text: 'Мягкий, не колется, после стирки не сел. Ответили в Telegram за 10 минут и помогли с размером.' },
];

export function Reviews() {
  return (
    <section className="section reviews" id="reviews">
      <div className="section__head" data-reveal>
        <p className="eyebrow">Отзывы · пример</p>
        <h2 className="h2">Проверено погодой</h2>
      </div>
      <div className="reviews__grid">
        {REVIEWS.map((r, i) => (
          <figure key={r.name} className="review glass-light" data-reveal style={{ '--d': `${i * 0.1}s` }}>
            <blockquote>«{r.text}»</blockquote>
            <figcaption>
              <b>{r.name}</b>
              <span>{r.item}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

const FAQ = [
  ['Как быстро придёт заказ?', 'Отправляем СДЭКом в течение 1–2 рабочих дней. Доставка по России — 2–7 дней, по Калининграду — на следующий день.'],
  ['Сколько стоит доставка?', 'По тарифу СДЭК, обычно 300–600 ₽. При заказе от 15 000 ₽ — бесплатно.'],
  ['Можно примерить перед оплатой?', 'Да. В пунктах СДЭК доступна примерка: оплачиваете только то, что подошло.'],
  ['Как вернуть или обменять?', 'В течение 14 дней с момента получения, если вещь не носили и сохранены бирки. Напишите нам в Telegram — пришлём инструкцию и оплатим обратную доставку при обмене размера.'],
  ['Как оплатить?', 'После оформления заказа менеджер свяжется с вами и пришлёт ссылку на оплату картой или СБП. Также можно оплатить при получении.'],
  ['Как подобрать размер?', 'Смотрите таблицу размеров в карточке товара. Посадка оверсайз — при сомнениях берите свой обычный размер или напишите нам.'],
];

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className="section faq" id="delivery">
      <div className="section__head" data-reveal>
        <p className="eyebrow">Доставка и возврат</p>
        <h2 className="h2">Спокойно, без мелкого шрифта</h2>
      </div>
      <div className="faq__list">
        {FAQ.map(([q, a], i) => (
          <div key={q} className={`faq__item ${open === i ? 'is-open' : ''}`} data-reveal>
            <button className="faq__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <span>{q}</span>
              <i aria-hidden="true" />
            </button>
            <div className="faq__a" role="region">
              <div>
                <p>{a}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState('idle');

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setState('error');
    setState('sending');
    try {
      const r = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'subscribe', email }),
      });
      if (!r.ok) throw new Error();
      setState('done');
      setEmail('');
    } catch {
      setState('fail');
    }
  };

  return (
    <footer className="footer" id="contacts">
      <div className="footer__top">
        <div className="footer__sub">
          <h2 className="h2">Письма с побережья</h2>
          <p className="muted">Ранний доступ к дропам и закрытые предзаказы. Раз в месяц, без спама.</p>
          <form className="subscribe" onSubmit={submit} noValidate>
            <label className="sr-only" htmlFor="sub-email">
              Почта
            </label>
            <input id="sub-email" type="email" placeholder="Ваша почта" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle'); }} autoComplete="email" />
            <button className="btn btn--accent" disabled={state === 'sending'}>
              {state === 'sending' ? '…' : 'Подписаться'}
            </button>
          </form>
          <p className="subscribe__msg" aria-live="polite">
            {state === 'done' && 'Готово — вы в списке.'}
            {state === 'error' && 'Проверьте адрес почты.'}
            {state === 'fail' && 'Не получилось отправить. Напишите нам в Telegram.'}
          </p>
        </div>
        <div className="footer__cols">
          <div>
            <p className="eyebrow">Связь</p>
            <a href="https://t.me/nordveil_shop" target="_blank" rel="noopener">Telegram @nordveil_shop</a>
            <a href="mailto:hello@nordveil.ru">hello@nordveil.ru</a>
          </div>
          <div>
            <p className="eyebrow">Соцсети</p>
            <a href="https://t.me/nordveil_shop" target="_blank" rel="noopener">Telegram</a>
            <a href="https://vk.com/nordveil" target="_blank" rel="noopener">ВКонтакте</a>
            <a href="https://instagram.com/nordveil" target="_blank" rel="noopener">Instagram</a>
          </div>
          <div>
            <p className="eyebrow">Доставка</p>
            <span>СДЭК по всей России</span>
            <span>Калининград, Россия</span>
          </div>
        </div>
      </div>
      <a className="credit" href={CREDIT.url} target="_blank" rel="noopener">
        <span className="credit__label">Сайт сделал</span>
        <span className="credit__name">{CREDIT.name}</span>
        <span className="credit__cta">
          {CREDIT.label}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M4 10 10 4M5 4h5v5" />
          </svg>
        </span>
      </a>
      <p className="footer__mark" aria-hidden="true">NORDVEIL</p>
      <div className="footer__bottom">
        <span>© {new Date().getFullYear()} NORDVEIL. Носи погоду.</span>
        <span>
          Концепт-проект · фото: Unsplash · сайт —{' '}
          <a href={CREDIT.url} target="_blank" rel="noopener" className="footer__credit">
            {CREDIT.name}
          </a>
        </span>
        <a href="#top">Наверх ↑</a>
      </div>
    </footer>
  );
}
