import { useEffect, useRef } from 'react';
import { LOOKBOOK } from '../data/products';
import { gsap, ScrollTrigger } from '../lib/smooth';
import { reducedMotion } from '../lib/env';

export default function Lookbook() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const countRef = useRef(null);
  const staticMode = reducedMotion();

  useEffect(() => {
    if (staticMode) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const setHeight = () => {
      section.style.height = `${dist() + window.innerHeight}px`;
    };
    setHeight();
    ScrollTrigger.addEventListener('refreshInit', setHeight);

    const ctx = gsap.context(() => {
      const tween = gsap.to(track, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const n = Math.min(LOOKBOOK.length, Math.floor(self.progress * LOOKBOOK.length) + 1);
            if (countRef.current) countRef.current.textContent = String(n).padStart(2, '0');
          },
        },
      });
      // лёгкий параллакс внутри кадров
      gsap.utils.toArray('.look__img', track).forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -3 },
          {
            xPercent: 3,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
          }
        );
      });
    }, section);

    return () => {
      ScrollTrigger.removeEventListener('refreshInit', setHeight);
      ctx.revert();
      section.style.height = '';
    };
  }, [staticMode]);

  return (
    <section ref={sectionRef} className={`lookbook ${staticMode ? 'lookbook--static' : ''}`} id="lookbook" aria-label="Лукбук">
      <div className="lookbook__sticky">
        <div className="lookbook__head">
          <p className="eyebrow">Лукбук · Зима 26</p>
          <p className="lookbook__count">
            <span ref={countRef}>01</span> / {String(LOOKBOOK.length).padStart(2, '0')}
          </p>
        </div>
        <div ref={trackRef} className="lookbook__track">
          <div className="look look--intro">
            <h2 className="h2">
              Носи
              <br />
              погоду
            </h2>
            <p className="muted">Снято на побережье Калининградской области: Зеленоградск, Куршская коса, Балтийск.</p>
          </div>
          {LOOKBOOK.map((l, i) => (
            <figure key={l.src} className="look">
              <div className="look__frame">
                <img className="look__img" src={l.src} alt={l.caption} loading="lazy" decoding="async" width="1800" height="1125" />
              </div>
              <figcaption>
                <span>{String(i + 1).padStart(2, '0')}</span>
                {l.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
