import { useEffect, useRef } from 'react';
import './needle-cursor.css';

export function NeedleCursor() {
  const overlay = useRef<SVGSVGElement>(null);
  const needle = useRef<SVGGElement>(null);
  const thread = useRef<SVGPathElement>(null);

  useEffect(() => {
    const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastMove = 0;
    let x = 0;
    let y = 0;
    let visible = false;
    let dragging = false;
    let spacing = 1.6;
    const points = Array.from({ length: 17 }, () => ({ x: 0, y: 0 }));
    function draw() {
      frame = 0;
      if (!visible) return;
      const targetSpacing = dragging ? 17 : 1.6;
      spacing += (targetSpacing - spacing) * (reduced.matches ? 1 : .12);
      points[0] = { x: x + 10.35, y: y + 14.4 };
      for (let i = 1; i < points.length; i++) {
        const targetX = points[i - 1].x + spacing;
        const targetY = points[i - 1].y + Math.sin(i * .8) * spacing * .6;
        const ease = reduced.matches ? 1 : dragging ? .15 : .32;
        points[i].x += (targetX - points[i].x) * ease;
        points[i].y += (targetY - points[i].y) * ease;
        const dx = points[i].x - points[i - 1].x;
        const dy = points[i].y - points[i - 1].y;
        const distance = Math.hypot(dx, dy);
        const maxDistance = spacing * 1.4;
        if (distance > maxDistance) {
          points[i].x = points[i - 1].x + dx / distance * maxDistance;
          points[i].y = points[i - 1].y + dy / distance * maxDistance;
        }
      }
      let path = `M ${points[0].x} ${points[0].y}`;
      for (let i = 1; i < points.length - 1; i++) {
        const next = points[i + 1];
        path += ` Q ${points[i].x} ${points[i].y} ${(points[i].x + next.x) / 2} ${(points[i].y + next.y) / 2}`;
      }
      const end = points[points.length - 1];
      path += ` L ${end.x} ${end.y}`;
      thread.current?.setAttribute('d', path);
      if (!reduced.matches && (dragging || performance.now() - lastMove < 1600)) frame = requestAnimationFrame(draw);
    }
    function hide() {
      visible = false;
      dragging = false;
      spacing = 1.6;
      overlay.current?.classList.remove('is-visible');
      document.documentElement.classList.remove('needle-cursor-active');
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function move(event: PointerEvent) {
      const target = event.target;
      if (!mouse.matches || event.pointerType !== 'mouse' || (target instanceof Element && target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), iframe, [data-native-cursor]'))) {
        hide();
        return;
      }
      x = event.clientX;
      y = event.clientY;
      lastMove = performance.now();
      dragging = (event.buttons & 1) !== 0;
      if (!visible) {
        points.forEach((point, i) => { point.x = x + 10.35 + i * 1.6; point.y = y + 14.4; });
        visible = true;
        overlay.current?.classList.add('is-visible');
        document.documentElement.classList.add('needle-cursor-active');
      }
      needle.current?.setAttribute('transform', `translate(${x} ${y}) scale(0.45)`);
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function release() {
      dragging = false;
      lastMove = performance.now();
      if (visible && !frame) frame = requestAnimationFrame(draw);
    }
    function leave(event: PointerEvent) { if (!event.relatedTarget) hide(); }
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', move, { passive: true });
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('dragend', release);
    document.addEventListener('pointerout', leave);
    window.addEventListener('blur', hide);
    mouse.addEventListener('change', hide);
    return () => {
      hide();
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', move);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('dragend', release);
      document.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', hide);
      mouse.removeEventListener('change', hide);
    };
  }, []);

  return <svg className="needle-cursor" ref={overlay} aria-hidden="true" focusable="false">
    <path ref={thread} className="needle-cursor-thread-outline" />
    <g ref={needle}>
      <path className="needle-cursor-body" d="M 0 0 L 26 29 Q 30 35 25 37 Q 22 38 19 33 Z" />
      <path className="needle-cursor-shine" d="M 3 4 L 22 30" />
      <ellipse className="needle-cursor-eye" cx="23" cy="32" rx="1.6" ry="3.2" transform="rotate(-39 23 32)" />
    </g>
  </svg>;
}
