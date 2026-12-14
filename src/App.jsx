import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import Hero from './components/Hero';
import Preloader from './components/Preloader';
import Header, { CartIcon } from './components/Header';
import Collection from './components/Collection';
import Lookbook from './components/Lookbook';
import { About, Reviews, Faq, Footer } from './components/Sections';
import CartDrawer from './components/CartDrawer';
import Cursor from './components/Cursor';
import { useCart } from './lib/cart';
import { initSmoothScroll, lockScroll, ScrollTrigger } from './lib/smooth';
import { formatPrice } from './data/products';

const ProductModal = lazy(() => import('./components/ProductModal'));

const parseHash = () => {
  const m = location.hash.match(/^#\/product\/([\w-]+)/);
  return m ? m[1] : null;
};

function MobileCartBar() {
  const { count, total, bump, setOpen, open } = useCart();
  return (
    <button className={`mbar glass ${count > 0 && !open ? 'is-on' : ''}`} onClick={() => setOpen(true)} aria-label="Открыть корзину">
      <CartIcon count={count} bump={bump} />
      <span>Корзина</span>
      <b className="price">{formatPrice(total)}</b>
    </button>
  );
}

// Появление блоков [data-reveal] и секций [data-inview] при скролле
function useReveal(enabled) {
  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
    );
    document.querySelectorAll('[data-reveal], [data-inview]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [enabled]);
}

export default function App() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [product, setProduct] = useState(parseHash);

  useEffect(() => {
    lockScroll(true);
    window.scrollTo(0, 0);
    initSmoothScroll();
    const onHash = () => setProduct(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const onReady = useCallback(() => {
    setProgress(1);
    setReady(true);
    if (!parseHash()) lockScroll(false);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, []);

  useReveal(ready);

  const openProduct = (id) => {
    history.pushState(null, '', `#/product/${id}`);
    setProduct(id);
  };
  const closeProduct = () => {
    if (parseHash()) history.pushState(null, '', location.pathname + location.search);
    setProduct(null);
  };

  return (
    <>
      <Preloader progress={progress} done={ready} />
      <Header />
      <main>
        <Hero onProgress={setProgress} onReady={onReady} />
        <Collection onOpen={openProduct} />
        <Lookbook />
        <About />
        <Reviews />
        <Faq />
      </main>
      <Footer />
      <CartDrawer />
      <MobileCartBar />
      <Cursor />
      {product && ready && (
        <Suspense fallback={null}>
          <ProductModal key={product} id={product} onClose={closeProduct} />
        </Suspense>
      )}
      <div className="grain" aria-hidden="true" />
    </>
  );
}
