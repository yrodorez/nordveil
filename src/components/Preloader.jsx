import { useEffect, useState } from 'react';
import { CREDIT } from '../data/credit';

export default function Preloader({ progress, done }) {
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 1100);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;
  const pct = Math.round(progress * 100);
  return (
    <div className={`preloader ${done ? 'is-done' : ''}`} role="status" aria-live="polite" aria-label={`Загрузка ${pct}%`}>
      <div className="preloader__inner">
        <span className="preloader__brand">NORDVEIL</span>
        <span className="preloader__pct">
          {String(pct).padStart(2, '0')}
          <small>%</small>
        </span>
      </div>
      <div className="preloader__line">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className="preloader__foot">
        <span className="preloader__note">Балтика · 54°43′ с.ш.</span>
        <span className="preloader__note">Сайт — {CREDIT.name}</span>
      </div>
    </div>
  );
}
