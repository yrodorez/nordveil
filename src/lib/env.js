export const isBrowser = typeof window !== 'undefined';

export const reducedMotion = () =>
  isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// «Мобильный» режим — узкий экран или сенсорный ввод без точного курсора
export const isMobile = () =>
  isBrowser && (window.matchMedia('(max-width: 820px)').matches || window.matchMedia('(pointer: coarse)').matches);

export const finePointer = () =>
  isBrowser && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
