import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function MotionEffects({ routeKey }) {
  useEffect(() => {
    const root = document.querySelector('#main');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!root || reducedMotion) return;

    const compact = matchMedia('(max-width: 760px)').matches;
    const context = gsap.context(() => {
      gsap.utils.toArray('.section-scene').forEach((scene, index) => {
        const section = scene.closest('.section, .pagehero');
        if (!section) return;
        const direction = index % 2 ? 1 : -1;
        gsap.fromTo(scene, { y: compact ? 12 : 30, rotation: direction * 3 }, {
          y: compact ? -12 : -30,
          rotation: direction * -3,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
      });

      const hero = root.querySelector('.hero-visual');
      if (hero) gsap.fromTo(hero, { rotationY: -7, rotationX: 2 }, {
        rotationY: 7,
        rotationX: -2,
        y: compact ? 12 : 28,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
      });

      gsap.utils.toArray('.banner, .founder-photo').forEach(image => {
        gsap.fromTo(image, { clipPath: 'inset(0 0 12% 0 round 20px)' }, {
          clipPath: 'inset(0 0 0% 0 round 20px)',
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: { trigger: image, start: 'top 84%', once: true }
        });
      });

      const footer = document.querySelector('.footer');
      if (footer) {
        const footerScene = footer.querySelector('.section-scene');
        if (footerScene) gsap.fromTo(footerScene, { y: 24, rotation: -3 }, {
          y: -24,
          rotation: 3,
          ease: 'none',
          scrollTrigger: { trigger: footer, start: 'top bottom', end: 'bottom top', scrub: 1 }
        });
        gsap.fromTo(footer.querySelectorAll('.cols > div'), { y: 18, opacity: 0 }, {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power2.out',
          scrollTrigger: { trigger: footer, start: 'top 78%', once: true }
        });
      }
    }, root);

    const cleanups = [];
    if (!compact && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      root.querySelectorAll('.card:not(.form):not(.success)').forEach(card => {
        card.classList.add('motion-card');
        const move = event => {
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          card.style.setProperty('--pointer-x', `${x * 100}%`);
          card.style.setProperty('--pointer-y', `${y * 100}%`);
          card.style.setProperty('--tilt-x', `${(x - 0.5) * 7}deg`);
          card.style.setProperty('--tilt-y', `${(0.5 - y) * 7}deg`);
        };
        const leave = () => {
          card.style.removeProperty('--tilt-x');
          card.style.removeProperty('--tilt-y');
        };
        card.addEventListener('pointermove', move);
        card.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          card.classList.remove('motion-card');
          card.removeEventListener('pointermove', move);
          card.removeEventListener('pointerleave', leave);
          card.style.removeProperty('--pointer-x');
          card.style.removeProperty('--pointer-y');
          leave();
        });
      });

      document.querySelectorAll('a.btn, .talk').forEach(button => {
        const moveX = gsap.quickTo(button, 'x', { duration: 0.35, ease: 'power3.out' });
        const moveY = gsap.quickTo(button, 'y', { duration: 0.35, ease: 'power3.out' });
        const move = event => {
          const rect = button.getBoundingClientRect();
          moveX((event.clientX - rect.left - rect.width / 2) * 0.12);
          moveY((event.clientY - rect.top - rect.height / 2) * 0.12);
        };
        const reset = () => { moveX(0); moveY(0); };
        button.addEventListener('pointermove', move);
        button.addEventListener('pointerleave', reset);
        cleanups.push(() => {
          button.removeEventListener('pointermove', move);
          button.removeEventListener('pointerleave', reset);
          gsap.set(button, { clearProps: 'x,y' });
        });
      });
    }

    const refresh = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(refresh);
      cleanups.forEach(cleanup => cleanup());
      context.revert();
    };
  }, [routeKey]);

  return null;
}
