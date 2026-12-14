import { useEffect, useRef } from 'react';
import { ScrollTrigger, scrollTo } from '../lib/smooth';
import { createFogScene } from '../lib/fogScene';
import { createFrameSequence, drawCover, loadManifest } from '../lib/frames';
import { isMobile, reducedMotion } from '../lib/env';

// Текстовые «остановки»: [появление, исчезновение] в долях прогресса
const STOPS = [
  { cls: 'stop--brand', text: 'NORDVEIL', at: [-1, 0.13] },
  { cls: 'stop--slogan', text: 'Носи погоду', at: [0.22, 0.4] },
  { cls: 'stop--line', text: 'Сшито для ветра, тумана и длинных прогулок', at: [0.5, 0.66] },
  { cls: 'stop--cta', text: 'Коллекция Зима 26', at: [0.8, 2] },
];
const FADE = 0.06;

const SCENES = [
  [0, '01 — Побережье'],
  [0.4, '02 — Павильон'],
  [0.74, '03 — Коллекция'],
];

const sm = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function Hero({ onProgress, onReady }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const stopRefs = useRef([]);
  const sceneRef = useRef(null);
  const barRef = useRef(null);
  const staticMode = reducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const mobile = isMobile();
    let disposed = false;
    let renderer = null; // { resize(w,h,dpr), draw(p) }
    let target = staticMode ? 1 : 0;
    let current = target;
    let raf = 0;
    let lastScene = -1;
    let st = null;

    const applyOverlay = (p) => {
      STOPS.forEach((s, i) => {
        const el = stopRefs.current[i];
        if (!el) return;
        const o = sm(s.at[0] - FADE, s.at[0], p) * (1 - sm(s.at[1], s.at[1] + FADE, p));
        const away = p > s.at[1] ? -1 : 1;
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translate3d(0, ${((1 - o) * 28 * away).toFixed(1)}px, 0)`;
        if (!mobile) el.style.filter = o > 0.99 ? 'none' : `blur(${((1 - o) * 10).toFixed(1)}px)`;
        el.style.visibility = o < 0.005 ? 'hidden' : 'visible';
      });
      let si = 0;
      SCENES.forEach(([from], i) => p >= from && (si = i));
      if (si !== lastScene && sceneRef.current) {
        lastScene = si;
        sceneRef.current.textContent = SCENES[si][1];
        sceneRef.current.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], {
          duration: 500,
          easing: 'cubic-bezier(.2,.7,.2,1)',
        });
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
    };

    const render = () => {
      renderer?.draw(current);
      applyOverlay(current);
    };

    const tick = () => {
      // мягкое догоняние прогресса — плавно и на нативном скролле iOS
      const d = target - current;
      current = Math.abs(d) < 0.0004 ? target : current + d * (mobile ? 0.22 : 0.16);
      render();
      raf = current !== target ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      if (!renderer) return;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      renderer.resize(w, h, dpr);
      render();
    };

    const init = async () => {
      const manifest = await loadManifest();
      if (disposed) return;

      if (manifest) {
        // ---- реальные кадры видео
        const ctx = canvas.getContext('2d', { alpha: false });
        let W = 1, H = 1, ratio = 1;
        const seq = createFrameSequence({ manifest, mobile, onProgress });
        let lastDrawn = null;
        renderer = {
          resize(w, h, r) {
            W = w; H = h; ratio = r;
            canvas.width = Math.round(w * r);
            canvas.height = Math.round(h * r);
            lastDrawn = null;
          },
          draw(p) {
            const img = seq.get(Math.round(p * (seq.count - 1)));
            if (!img || img === lastDrawn) return;
            lastDrawn = img;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            drawCover(ctx, img, W, H);
          },
        };
        resize();
        await seq.ready;
        if (disposed) return;
        render();
      } else {
        // ---- заглушка: процедурный пролёт сквозь туман
        renderer = createFogScene(canvas);
        resize();
        // «прелоадер» для заглушки — ждём шрифты
        const t0 = performance.now();
        await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 1500))]);
        const minTime = 900;
        await new Promise((res) => {
          const step = () => {
            const k = Math.min(1, (performance.now() - t0) / minTime);
            onProgress?.(k);
            k < 1 ? requestAnimationFrame(step) : res();
          };
          step();
        });
        if (disposed) return;
      }
      onReady?.();

      if (staticMode) return render();

      st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          target = self.progress;
          kick();
        },
      });
      target = st.progress;
      current = target;
      render();
    };

    init();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      st?.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={sectionRef} className={`hero ${staticMode ? 'hero--static' : ''}`} id="top" aria-label="NORDVEIL — Носи погоду">
      <div className="hero__sticky">
        <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />
        <div className="hero__shade" aria-hidden="true" />

        {staticMode ? (
          <div className="hero__static">
            <h1 className="display">NORDVEIL</h1>
            <p className="hero__static-sub">Носи погоду</p>
            <button className="btn btn--accent" onClick={() => scrollTo('#collection')}>
              Коллекция Зима 26 ↓
            </button>
          </div>
        ) : (
          <div className="hero__stops">
            {STOPS.map((s, i) => {
              const Tag = i === 0 ? 'h1' : 'p';
              return (
                <Tag key={s.cls} ref={(el) => (stopRefs.current[i] = el)} className={`stop ${s.cls}`}>
                  {i === 3 ? (
                    <button className="stop__cta" onClick={() => scrollTo('#collection')}>
                      <span>{s.text}</span> <span className="stop__arrow">↓</span>
                    </button>
                  ) : (
                    s.text
                  )}
                </Tag>
              );
            })}
          </div>
        )}

        {!staticMode && (
          <div className="hero__hud glass" aria-hidden="true">
            <span ref={sceneRef} className="hero__scene">01 — Побережье</span>
            <span className="hero__track">
              <i ref={barRef} />
            </span>
            <span className="hero__hint">Листайте</span>
          </div>
        )}
      </div>
    </section>
  );
}
