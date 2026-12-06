import { useEffect, useRef } from 'react';
// A winding river of points (Eridanus is the river constellation), drawn in 3D on a 2D canvas.
export default function River() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, g = c.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, raf = 0, visible = true, px = 0, tx = 0;
    const draw = ms => {
      const t = still ? 0 : ms / 1000;
      px += (tx - px) * .05; g.clearRect(0, 0, w, h);
      const cols = w < 600 ? 46 : 90;
      for (let j = -4; j <= 4; j++) for (let i = 0; i <= cols; i++) {
        const u = i / cols, z = Math.sin(u * 7 + t * .5 + j * .22) * .5 + j * .04;
        const s = 1 / (1.5 - z * .55);
        const x = w * (.5 + (u - .5) * 1.25 * s + px * z * .04);
        const y = h * (.5 + (Math.sin(u * 5.2 - t * .35) * .23 + j * .035 + Math.sin(u * 13 + t + j) * .012) * s * 1.2);
        const edge = Math.sin(Math.PI * u);
        g.fillStyle = j === 0 ? `rgba(124,58,237,${edge})` : `rgba(17,17,17,${edge * (.34 - Math.abs(j) * .055)})`;
        g.beginPath(); g.arc(x, y, (j === 0 ? 2.1 : 1.35) * s, 0, 7); g.fill();
      }
      if (!still && visible) raf = requestAnimationFrame(draw);
    };
    const size = () => { const d = Math.min(devicePixelRatio, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); cancelAnimationFrame(raf); draw(performance.now()); };
    const move = e => { tx = e.clientX / innerWidth - .5; };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(draw); });
    const ro = new ResizeObserver(size);
    ro.observe(c); io.observe(c); addEventListener('pointermove', move, { passive: true });
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} className="river" aria-hidden="true" />;
}
