import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reducedMotion } from './env';

gsap.registerPlugin(ScrollTrigger);

let lenis = null;

export function initSmoothScroll() {
  if (reducedMotion()) return null;
  // На тач-устройствах оставляем нативный скролл (так плавнее на iPhone),
  // Lenis сглаживает только колесо мыши/тачпад.
  lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 3), syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollTo(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4, ...opts });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (typeof el === 'number') window.scrollTo({ top: el, behavior: 'smooth' });
    else el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
}

// Блокировка скролла под модалками/корзиной
export function lockScroll(on) {
  document.documentElement.classList.toggle('is-locked', on);
  if (!lenis) return;
  on ? lenis.stop() : lenis.start();
}

export { gsap, ScrollTrigger };
