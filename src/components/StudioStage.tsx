import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import {
  MOBILE_BREAKPOINT,
  STATION_CAMERAS,
  STUDIO_IMAGE_HEIGHT,
  STUDIO_IMAGE_WIDTH,
  STUDIO_VISIBLE_RATIO,
} from '../data/stations';

interface StudioStageProps {
  currentStation: number;
  splashOpen: boolean;
  onAdvanceFromSplash: () => void;
}

export const StudioStage: React.FC<StudioStageProps> = ({
  currentStation,
  splashOpen,
  onAdvanceFromSplash,
}) => {
  const cameraRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    let rafId = 0;

    const prefersReducedMotion = () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = () => window.innerWidth < MOBILE_BREAKPOINT;

    const updateCamera = (immediate: boolean) => {
      const camera = cameraRef.current;
      const img = imageRef.current;
      if (!camera || !img) return;

      img.style.width = `${STUDIO_IMAGE_WIDTH}px`;
      img.style.height = `${STUDIO_IMAGE_HEIGHT}px`;

      if (splashOpen) {
        const scale = Math.min(
          window.innerWidth / STUDIO_IMAGE_WIDTH,
          window.innerHeight / STUDIO_IMAGE_HEIGHT
        );
        const x = Math.round((window.innerWidth - STUDIO_IMAGE_WIDTH * scale) / 2);
        const y = Math.round((window.innerHeight - STUDIO_IMAGE_HEIGHT * scale) / 2);
        camera.style.transition =
          immediate || prefersReducedMotion()
            ? 'none'
            : 'transform 1100ms cubic-bezier(.34,1.24,.44,1)';
        camera.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
        return;
      }

      if (isNarrow()) {
        const coverScale = Math.max(
          window.innerWidth / STUDIO_IMAGE_WIDTH,
          window.innerHeight / STUDIO_IMAGE_HEIGHT
        );
        camera.style.transition = 'none';
        camera.style.transform = `translate3d(0,0,0) scale(${coverScale})`;
        return;
      }

      const massstab = Math.max(
        window.innerWidth / (STUDIO_VISIBLE_RATIO * STUDIO_IMAGE_WIDTH),
        window.innerHeight / STUDIO_IMAGE_HEIGHT
      );
      const idx = Math.max(0, Math.min(currentStation, STATION_CAMERAS.length - 1));
      const s = STATION_CAMERAS[idx];
      const gb = STUDIO_IMAGE_WIDTH * massstab;
      const gh = STUDIO_IMAGE_HEIGHT * massstab;

      let x = window.innerWidth / 2 - s.cx * gb;
      let y = window.innerHeight / 2 - s.cy * gh;
      x = Math.min(0, Math.max(x, window.innerWidth - gb));
      y = Math.min(0, Math.max(y, window.innerHeight - gh));

      camera.style.transition =
        immediate || prefersReducedMotion()
          ? 'none'
          : 'transform 900ms cubic-bezier(.34,1.24,.44,1)';
      camera.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0) scale(${massstab})`;
    };

    const startBreathing = () => {
      cancelAnimationFrame(rafId);
      const img = imageRef.current;
      if (!img) return;
      if (prefersReducedMotion() || isNarrow()) {
        img.style.transform = '';
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const t = (now - start) / 1000;
        img.style.transform = `translate3d(${(Math.sin(t * 0.18) * 5).toFixed(2)}px,${(
          Math.cos(t * 0.13) * 3
        ).toFixed(2)}px,0)`;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    updateCamera(false);
    startBreathing();

    const onResize = () => {
      updateCamera(true);
      startBreathing();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
    };
  }, [currentStation, splashOpen]);

  return (
    <>
      <div
        id="buehne"
        className="fixed inset-0 overflow-hidden bg-hbs-slate-dark select-none"
        aria-hidden="true"
      >
        <div
          ref={cameraRef}
          id="kamera"
          className="absolute top-0 left-0 origin-top-left will-change-transform hbs-camera-transition"
        >
          <img
            ref={imageRef}
            id="bild"
            src="/assets/werkstatt-panorama.jpg"
            alt=""
            className="block will-change-transform max-md:brightness-[0.42] max-md:saturate-[0.85]"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
        {/* Subtle HBS Frost-Slate atmosphere vignette when working on a station */}
        {!splashOpen && (
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, rgba(9,29,46,0.34) 0%, rgba(9,29,46,0.06) 28%, rgba(9,29,46,0.72) 68%, rgba(9,29,46,0.92) 100%)',
            }}
          />
        )}
      </div>

      {/* Start Splash with HBS Game Design Logo */}
      <AnimatePresence>
        {splashOpen && (
          <motion.div
            id="startMarke"
            role="button"
            tabIndex={0}
            aria-label="HBS Game Design Werkstatt starten"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
            onClick={onAdvanceFromSplash}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onAdvanceFromSplash();
              }
            }}
            className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-hbs-slate-dark/40 backdrop-blur-[2px] cursor-pointer"
          >
            <div className="flex flex-col items-center justify-center gap-5 max-w-[min(92vw,62rem)]">
              <motion.img
                src="/assets/start-logo.png"
                alt="HBS Game Design Werkstatt – Gemeinsam mit KI vom Lernziel zum Lernspiel."
                initial={{ y: 12, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-[min(86vw,50rem)] h-auto block drop-shadow-[0_14px_28px_rgba(9,29,46,0.55)]"
                style={{ imageRendering: 'pixelated' }}
              />

              <motion.div
                animate={{
                  y: [0, -3, 0],
                  boxShadow: [
                    '0 10px 26px rgba(9,29,46,0.45)',
                    '0 14px 32px rgba(243,146,0,0.42)',
                    '0 10px 26px rgba(9,29,46,0.45)',
                  ],
                }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="hbs-btn-dark inline-flex items-center gap-2.5 px-5 py-3 rounded-full text-sm sm:text-base font-semibold text-white border border-hbs-amber/50"
              >
                <Sparkles className="w-4 h-4 text-hbs-amber shrink-0" />
                <span>Klicke, um weiterzumachen</span>
                <span className="hbs-keycap-dark hidden sm:inline-block">↵</span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
