import { useEffect, useState } from 'react';

/** Which of these sections is under the header now ('' when it is none of them). */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const line = innerHeight * 0.35;
      const atEnd = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      setActive(atEnd ? ids[ids.length - 1] : ids.find((id) => {
        const r = document.getElementById(id)?.getBoundingClientRect();
        return r && r.top <= line && r.bottom > line;
      }) ?? '');
    };
    const ask = () => { frame ||= requestAnimationFrame(check); };
    check();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, [ids]);
  return active;
}

/** Cards with the class "tilt" lean towards the mouse. Off for touch screens and reduced motion. */
export function useTilt() {
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let card: HTMLElement | null = null;
    const flat = () => { card?.style.removeProperty('transform'); card = null; };
    const move = (e: PointerEvent) => {
      const next = (e.target as Element).closest?.<HTMLElement>('.tilt') ?? null;
      if (next !== card) flat();
      if (!next || next.querySelector('input:focus')) { flat(); return; } // keep still while typing
      card = next;
      const r = next.getBoundingClientRect();
      const x = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      const y = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      next.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateZ(12px)`;
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', flat);
    return () => { flat(); document.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', flat); };
  }, []);
}

/** Blocks below the first screen rise into place once, when they are scrolled to. */
export function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.setAttribute('data-reveal', 'done');
      seen.unobserve(e.target);
    }), { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll<HTMLElement>('main section:not(#home) h2, main section:not(#home) article').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.setAttribute('data-reveal', 'wait');
      seen.observe(el);
    });
    return () => { seen.disconnect(); document.querySelectorAll('[data-reveal]').forEach((el) => el.removeAttribute('data-reveal')); };
  }, []);
}

/** Lights the card with the class "glow" that the mouse is over, or that was tapped or reached with the keyboard. */
export function useGlow() {
  useEffect(() => {
    let card: HTMLElement | null = null;
    const light = (target: EventTarget | null) => {
      const next = target instanceof Element ? target.closest<HTMLElement>('.glow') : null;
      if (next !== card) { card?.removeAttribute('data-lit'); next?.setAttribute('data-lit', ''); card = next; }
    };
    const point = (e: PointerEvent) => {
      if (e.type === 'pointermove' && e.pointerType !== 'mouse') return; // scrolling with a finger does not light cards
      light(e.target);
    };
    const tap = (e: MouseEvent) => point(e as PointerEvent);
    const focus = (e: FocusEvent) => { if ((e.target as Element).matches(':focus-visible')) light(e.target); };
    const off = () => light(null);
    document.addEventListener('pointermove', point, { passive: true });
    document.addEventListener('click', tap);
    document.addEventListener('focusin', focus);
    document.documentElement.addEventListener('mouseleave', off);
    return () => {
      off();
      document.removeEventListener('pointermove', point);
      document.removeEventListener('click', tap);
      document.removeEventListener('focusin', focus);
      document.documentElement.removeEventListener('mouseleave', off);
    };
  }, []);
}
