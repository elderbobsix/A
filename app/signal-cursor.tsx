'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

const TRAIL_LENGTH = 7;

export function SignalCursor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!finePointer.matches || reducedMotion.matches) return;

    const container = containerRef.current;
    if (!container) return;

    const positions = Array.from({ length: TRAIL_LENGTH }, () => ({ x: -40, y: -40 }));
    let targetX = -40;
    let targetY = -40;
    let animationFrame = 0;
    let initialized = false;

    const render = () => {
      positions[0].x += (targetX - positions[0].x) * 0.42;
      positions[0].y += (targetY - positions[0].y) * 0.42;

      for (let index = 1; index < positions.length; index += 1) {
        positions[index].x += (positions[index - 1].x - positions[index].x) * 0.34;
        positions[index].y += (positions[index - 1].y - positions[index].y) * 0.34;
      }

      dotRefs.current.forEach((dot, index) => {
        if (!dot) return;
        dot.style.transform = `translate3d(${positions[index].x}px, ${positions[index].y}px, 0) translate(-50%, -50%)`;
      });

      animationFrame = window.requestAnimationFrame(render);
    };

    const move = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      const target = event.target;
      const overTextField = target instanceof Element && Boolean(target.closest('input, textarea, select'));
      container.classList.toggle('is-over-text', overTextField);
      if (!initialized) {
        positions.forEach((position) => {
          position.x = targetX;
          position.y = targetY;
        });
        initialized = true;
      }
      container.classList.add('is-visible');
    };
    const hide = () => container.classList.remove('is-visible', 'is-over-text');
    const press = () => container.classList.add('is-pressed');
    const release = () => container.classList.remove('is-pressed');

    document.body.classList.add('has-signal-cursor');
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    animationFrame = window.requestAnimationFrame(render);

    return () => {
      document.body.classList.remove('has-signal-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      document.documentElement.removeEventListener('mouseleave', hide);
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div className="signal-cursor" ref={containerRef} aria-hidden="true">
      {Array.from({ length: TRAIL_LENGTH }, (_, index) => (
        <span
          className="signal-cursor-dot"
          key={index}
          ref={(element) => { dotRefs.current[index] = element; }}
          style={{
            '--trail-size': `${Math.max(2, 7 - index * 0.7)}px`,
            '--trail-opacity': Math.max(0.16, 1 - index * 0.12),
          } as CSSProperties}
        />
      ))}
    </div>
  );
}
