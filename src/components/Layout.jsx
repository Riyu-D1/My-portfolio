import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css'
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const Layout = ({ children }) => {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      smoothTouch: false,
      touchMultiplier: 2,
    });

    window.__unit = { ...(window.__unit || {}), lenis };
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.__unit?.lenis === lenis) delete window.__unit.lenis;
    };
  }, []);

  return (
    <div className="app-container">
      <a className="skip-link" href="#main">SKIP TO CONTENT</a>
      {children}
    </div>
  );
};

export default Layout;
