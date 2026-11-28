import { useRef, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import LazyScene from '../scene/LazyScene';
import Boot from '../components/Boot';
import InstrumentChrome from '../components/chrome/InstrumentChrome';
import AccentPicker from '../components/AccentPicker';
import HeroBeat from '../beats/HeroBeat';
import AboutBeat from '../beats/AboutBeat';
import ProjectsBeat from '../beats/ProjectsBeat';
import SkillsBeat from '../beats/SkillsBeat';
import ContactBeat from '../beats/ContactBeat';
import Marquee from '../components/Marquee';
import { rig, scrollToBeat } from '../scene/scrollRig';
import { featuredProjects } from '../data/projects';
import '../beats/beat.css';

gsap.registerPlugin(ScrollTrigger);

const TL_LEN = 8;
const MODULE_START = 2;
const MODULE_STEP = 0.5;
const moduleSeg = (i) => [MODULE_START + i * MODULE_STEP, MODULE_START + (i + 1) * MODULE_STEP];
const MODULE_SEGMENTS = Array.from({ length: 6 }, (_, i) => moduleSeg(i));

const SEGMENTS = {
  hero: [0, 1],
  diagnostics: [1, 2],
  modules: [MODULE_START, MODULE_START + 6 * MODULE_STEP],
  telemetry: [5, 6.5],
  transmit: [6.5, 8],
};

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Home = () => {
  const trackRef = useRef(null);
  const location = useLocation();
  const [booted, setBooted] = useState(
    () => reducedMotion() || window.innerWidth <= 720
  );
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    if (booted) return undefined;
    rig.intro = 0;
    rig.screen = 'TERM';
    rig.terminal = '';
    rig.progress = 0;

    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    window.scrollTo(0, 0);

    let rafId = 0;
    const lockLenis = () => {
      const lenis = window.__unit?.lenis;
      if (lenis) {
        lenis.stop();
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        rafId = window.requestAnimationFrame(lockLenis);
      }
    };
    lockLenis();

    const preventScroll = (event) => {
      event.preventDefault();
      window.scrollTo(0, 0);
    };
    const pinScroll = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('scroll', pinScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('scroll', pinScroll);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      window.scrollTo(0, 0);
      const lenis = window.__unit?.lenis;
      lenis?.scrollTo(0, { immediate: true, force: true });
      lenis?.start();
    };
  }, [booted]);

  const handleBootComplete = () => {
    window.scrollTo(0, 0);
    window.__unit?.lenis?.scrollTo(0, { immediate: true, force: true });
    rig.progress = 0;
    rig.screen = 'RD';
    gsap.to(rig, { intro: 1, duration: 1.9, ease: 'power3.inOut' });
    setBooted(true);
  };

  useEffect(() => {
    if (!booted || !location.state?.beat) return undefined;
    const id = window.setTimeout(() => scrollToBeat(location.state.beat), 120);
    return () => window.clearTimeout(id);
  }, [booted, location.state]);


  useEffect(() => {
    const activate = () => setMotionReady(true);
    const constrained = window.innerWidth <= 720
      || window.matchMedia('(pointer: coarse)').matches
      || navigator.hardwareConcurrency <= 4
      || navigator.deviceMemory <= 4;

    if (!constrained) {
      if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(activate, { timeout: 1200 });
        return () => window.cancelIdleCallback(id);
      }
      const id = window.setTimeout(activate, 500);
      return () => window.clearTimeout(id);
    }

    const events = ['scroll', 'pointerdown', 'touchstart', 'keydown'];
    events.forEach((event) => window.addEventListener(event, activate, { once: true, passive: true }));
    return () => events.forEach((event) => window.removeEventListener(event, activate));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!motionReady || !track || reducedMotion()) {
      Object.assign(rig, { px: 0, py: 0.35, pz: 6.25, tx: -0.28, rotY: 0.15, matMode: 1, glow: 1, mode: 'UNIT_01', progress: 0 });
      if (rig.screen !== 'TERM') rig.screen = 'RD';
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          onUpdate: (self) => { rig.progress = self.progress; },
        },
      });

      // HERO — settle from wireframe ghost into the instrument.
      tl.set('.beat--hero', { autoAlpha: 1 }, 0);
      tl.to(rig, { pz: 5.85, tx: -0.28, matMode: 0.68, duration: 1.0 }, 0);

      // DIAGNOSTICS — orbit left, device frame-right, material becomes solid.
      tl.to(rig, {
        px: -2.55, py: 0.55, pz: 4.7, tx: -1.05, ty: 0.15,
        rotY: 0.68, matMode: 1, duration: 0.58,
      }, 1.0);

      // MODULES — six measured pushes; close, offset, then enter glass phase.
      const pushes = [
        { px: -1.8, py: 0.56, pz: 4.3, tx: -0.9, ty: 0.12, rotY: 0.54, matMode: 1 },
        { px: -2.2, py: 0.28, pz: 4.05, tx: -0.96, ty: 0.04, rotY: 0.38, matMode: 1.12 },
        { px: -1.36, py: 0.48, pz: 3.3, tx: -0.68, ty: 0.08, rotY: 0.2, matMode: 1.34 },
        { px: -2.02, py: 0.68, pz: 3.9, tx: -0.86, ty: 0.02, rotY: 0.02, matMode: 1.62 },
        { px: -1.18, py: 1.0, pz: 4.0, tx: -0.56, ty: -0.08, rotY: -0.16, matMode: 1.85 },
        { px: -1.68, py: 0.38, pz: 3.45, tx: -0.76, ty: 0.02, rotY: -0.32, matMode: 2 },
      ];
      pushes.forEach((pose, i) => tl.to(rig, { ...pose, duration: 0.42 }, MODULE_SEGMENTS[i][0]));

      // TELEMETRY — pull back, top-down and monochrome solid.
      tl.to(rig, {
        px: 0, py: 2.05, pz: 5.7, tx: 0, ty: -0.35,
        rotY: -0.48, matMode: 1, glow: 1.1, duration: 0.7,
      }, SEGMENTS.telemetry[0]);

      // TRANSMIT — close on the phosphor CRT; accent becomes the interrupt.
      tl.to(rig, {
        px: 0.78, py: 0.42, pz: 3.35, tx: 0.86, ty: 0.25,
        rotY: 0.08, glow: 1.85, duration: 0.85,
      }, SEGMENTS.transmit[0]);

      const beat = (sel, [a, b]) => {
        tl.fromTo(sel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.22, ease: 'power2.out' }, a);
        tl.to(sel, { autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, b - 0.05);
      };
      tl.to('.beat--hero', { autoAlpha: 0, duration: 0.22, ease: 'power2.in' }, SEGMENTS.hero[1] - 0.05);
      beat('.beat--diagnostics', SEGMENTS.diagnostics);
      beat('.beat--modules', SEGMENTS.modules);
      beat('.beat--telemetry', SEGMENTS.telemetry);
      beat('.beat--transmit', [SEGMENTS.transmit[0], TL_LEN]);

      MODULE_SEGMENTS.forEach((seg, i) => {
        const sel = `.mod-panel--${i + 1}`;
        tl.fromTo(sel, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 0.16, ease: 'power2.out' }, seg[0] + 0.03);
        tl.to(sel, { autoAlpha: 0, y: -18, duration: 0.14, ease: 'power2.in' }, seg[1] - 0.06);
      });

      tl.fromTo('.mq-fixed', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, MODULE_START - 0.05);
      tl.to('.mq-fixed', { autoAlpha: 0, duration: 0.15 }, SEGMENTS.modules[1] + 0.05);

      const H = () => track.offsetHeight - window.innerHeight;
      const segTrigger = ([a, b], onToggle) =>
        ScrollTrigger.create({
          trigger: track,
          start: () => `top+=${Math.max(-1, H() * (a / TL_LEN) - (a === 0 ? 1 : 0))} top`,
          end: () => `top+=${H() * (b / TL_LEN)} top`,
          onToggle,
        });

      segTrigger(SEGMENTS.hero, (s) => {
        document.querySelector('.beat--hero')?.classList.toggle('is-live', s.isActive);
        if (s.isActive) rig.mode = 'HERO';
      });
      segTrigger([0.45, 1.0], (s) => { if (s.isActive) rig.screen = 'HELLO'; });
      segTrigger([0.0, 0.45], (s) => { if (s.isActive && rig.screen !== 'TERM') rig.screen = 'RD'; });

      segTrigger(SEGMENTS.diagnostics, (s) => {
        document.querySelector('.beat--diagnostics')?.classList.toggle('is-live', s.isActive);
        if (s.isActive) { rig.mode = 'DIAGNOSTICS'; rig.screen = 'DIAG'; }
      });

      MODULE_SEGMENTS.forEach((seg, i) => {
        segTrigger(seg, (s) => {
          document.querySelector(`.mod-panel--${i + 1}`)?.classList.toggle('is-live', s.isActive);
          if (s.isActive) { rig.mode = 'MODULES'; rig.screen = String(i + 1).padStart(2, '0'); }
        });
      });

      segTrigger(SEGMENTS.telemetry, (s) => {
        document.querySelector('.beat--telemetry')?.classList.toggle('is-live', s.isActive);
        if (s.isActive) { rig.mode = 'TELEMETRY'; rig.screen = 'STATS'; }
      });
      segTrigger(SEGMENTS.transmit, (s) => {
        document.querySelector('.beat--transmit')?.classList.toggle('is-live', s.isActive);
        if (s.isActive) { rig.mode = 'TRANSMIT'; rig.screen = 'TX'; }
      });

      window.setTimeout(() => ScrollTrigger.refresh(), 80);
    }, trackRef);

    return () => ctx.revert();
  }, [motionReady]);

  return (
    <div ref={trackRef} className="scroll-track" style={{ position: 'relative', height: '1080vh' }}>
      <LazyScene />

      <div className="overlay-stack" style={{ opacity: booted ? 1 : 0, transition: 'opacity 500ms ease' }}>
        <HeroBeat />
        <AboutBeat />
        <ProjectsBeat />
        <SkillsBeat />
        <ContactBeat />
        <div className="mq-fixed" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, opacity: 0, visibility: 'hidden' }}>
          <Marquee items={['MODULES', ...featuredProjects.slice(0, 6).map((p) => p.title), 'WORK INDEX']} />
        </div>
      </div>

      <InstrumentChrome />
      <AccentPicker />
      {!booted && <Boot onComplete={handleBootComplete} />}
    </div>
  );
};

export default Home;
