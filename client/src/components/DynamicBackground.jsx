import { useEffect, useRef } from 'react';

export default function DynamicBackground() {
  const parallaxRef = useRef(null);

  useEffect(() => {
    const el = parallaxRef.current;
    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!el || prefersReducedMotion) return undefined;

    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -16;
      const ny = (e.clientY / window.innerHeight - 0.5) * -12;
      el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 ambient-frost-mesh" aria-hidden="true">
      <div ref={parallaxRef} className="w-full h-full relative transition-transform duration-surface-enter ease-out">
        <img
          src="/bg/light-mode.png"
          alt=""
          className="dynamic-bg-motion absolute inset-0 w-full h-full object-cover object-center opacity-100 dark:opacity-0 transition-opacity duration-surface-enter"
        />
        <img
          src="/bg/dark-mode.png"
          alt=""
          className="dynamic-bg-motion absolute inset-0 w-full h-full object-cover object-center opacity-0 dark:opacity-100 transition-opacity duration-surface-enter"
        />
      </div>

      {/* Light subtle veil so background art shines vividly through translucent glass cards */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-[#EBF5FF]/12 to-[#DDF0FF]/18 dark:from-[#060B14]/25 dark:via-[#0B1322]/18 dark:to-[#060B14]/35 transition-colors duration-surface-enter" />
    </div>
  );
}
