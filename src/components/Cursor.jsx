import { useEffect, useRef } from 'react';
import { finePointer, reducedMotion } from '../lib/env';

// Кастомный курсор (только десктоп). Над [data-cursor="view"] превращается в «Смотреть».
export default function Cursor() {
  const ref = useRef(null);
  const enabled = finePointer();

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-cursor');
    const el = ref.current;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    const k = reducedMotion() ? 1 : 0.2;

    const loop = () => {
      cx += (x - cx) * k;
      cy += (y - cy) * k;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add('is-visible');
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const over = (e) => {
      const t = e.target.closest?.('[data-cursor], a, button, input, select, textarea, label');
      const mode = t?.dataset?.cursor || (t ? 'link' : '');
      el.dataset.mode = mode;
    };
    const leave = () => el.classList.remove('is-visible');

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerover', over);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div ref={ref} className="cursor" aria-hidden="true">
      <span className="cursor__ring">
        <span className="cursor__label">Смотреть</span>
      </span>
    </div>
  );
}
