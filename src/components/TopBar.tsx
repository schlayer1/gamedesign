import React from 'react';
import { HelpCircle, Eye, RotateCcw } from 'lucide-react';
import { STATION_CAMERAS, STATIONS } from '../data/stations';
import { GameDesignAnswers } from '../utils/promptEngine';

interface TopBarProps {
  currentStation: number;
  answers: GameDesignAnswers;
  splashOpen: boolean;
  onSelectStation: (index: number) => void;
  onOpenWelcome: () => void;
  onOpenPreview: () => void;
  onReset: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentStation,
  answers,
  splashOpen,
  onSelectStation,
  onOpenWelcome,
  onOpenPreview,
  onReset,
}) => {
  const filledCount = Object.keys(answers).length;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 pointer-events-none px-3 sm:px-5 pt-2.5 sm:pt-3">
      <div className="max-w-[2100px] mx-auto flex items-start justify-between gap-2 sm:gap-4">
        {/* Left: HBS Siegel + App Title + Info */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-2.5">
          <div className="hbs-card !rounded-2xl px-2.5 py-1.5 flex items-center gap-2.5 shadow-lg">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white p-1 sm:p-1.5 flex items-center justify-center border border-hbs-blue/20 shadow-xs shrink-0">
              <img
                src="/Siegel_bunt.png"
                alt="Heimbürgeschule Kahla Siegel"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="hidden sm:block pr-1">
              <div className="font-outfit font-semibold text-sm leading-tight text-hbs-slate-dark">
                HBS Game Design Werkstatt
              </div>
              <div className="font-mono-geist text-[10px] uppercase tracking-[0.12em] text-hbs-blue-deep">
                Heimbürgeschule Kahla • Promptlabor
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenWelcome}
            aria-haspopup="dialog"
            aria-label="So funktioniert’s öffnen"
            className="hbs-btn-base hbs-btn-secondary min-h-[44px] px-3 sm:px-3.5 rounded-2xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer shadow-md"
          >
            <HelpCircle className="w-4 h-4 text-hbs-blue shrink-0" />
            <span>So funktioniert’s</span>
          </button>
        </div>

        {/* Center: 8 Hanging Studio Lamps (Desktop) / Compact Station Indicator (Mobile) */}
        {!splashOpen && (
          <nav
            aria-label="Stationen"
            className="pointer-events-auto flex items-center justify-center"
          >
            <div className="hidden md:flex items-start gap-3 px-4 py-1.5 rounded-b-2xl bg-hbs-slate-dark/80 backdrop-blur-md border border-t-0 border-white/15 shadow-lg">
              {STATION_CAMERAS.map((cam, idx) => {
                const station = STATIONS[idx];
                const title = station.titelFuer ? station.titelFuer(answers) : station.titel;
                const lit = idx <= currentStation;
                const active = idx === currentStation;

                return (
                  <button
                    key={`${cam.name}-${idx}`}
                    type="button"
                    onClick={() => onSelectStation(idx)}
                    title={`Station ${idx + 1}: ${title}`}
                    aria-label={`Station ${idx + 1}: ${title}`}
                    aria-current={active ? 'step' : undefined}
                    className="group relative flex flex-col items-center min-w-[28px] min-h-[44px] pt-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hbs-amber rounded-lg"
                  >
                    <span className="w-[2px] h-2.5 bg-slate-400/70 block" />
                    <span
                      className={`w-5 h-2.5 rounded-t-full rounded-b-[3px] transition-colors ${
                        active
                          ? 'bg-hbs-blue shadow-[0_0_8px_rgba(11,123,167,0.8)]'
                          : lit
                          ? 'bg-slate-600 group-hover:bg-hbs-blue'
                          : 'bg-slate-700/80 group-hover:bg-slate-600'
                      }`}
                    />
                    <span
                      className={`w-2.5 h-2.5 -mt-0.5 rounded-full transition-all ${
                        active
                          ? 'bg-hbs-amber shadow-[0_0_12px_4px_rgba(243,146,0,0.85)] scale-110'
                          : lit
                          ? 'bg-hbs-teal shadow-[0_0_8px_2px_rgba(0,168,150,0.65)]'
                          : 'bg-slate-500/70'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="md:hidden hbs-card !rounded-2xl px-3 py-2 min-h-[44px] flex items-center gap-1.5 text-xs font-semibold text-hbs-slate-dark shadow-md">
              <span className="w-2 h-2 rounded-full bg-hbs-teal" />
              <span className="font-mono-geist tabular-nums">
                {currentStation + 1}/{STATIONS.length}
              </span>
            </div>
          </nav>
        )}

        {/* Right: Quick Preview & Reset */}
        <div className="pointer-events-auto flex items-center gap-2">
          {!splashOpen && (
            <button
              type="button"
              onClick={onOpenPreview}
              aria-label="Aktuellen Prompt ansehen"
              className="hbs-btn-base hbs-btn-secondary min-h-[44px] px-3 sm:px-3.5 rounded-2xl inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer shadow-md"
            >
              <Eye className="w-4 h-4 text-hbs-blue shrink-0" />
              <span className="hidden lg:inline">Prompt ansehen</span>
              {filledCount > 0 && (
                <span className="font-mono-geist text-[11px] px-1.5 py-0.5 rounded-full bg-hbs-blue-light text-hbs-blue-deep tabular-nums">
                  {filledCount}
                </span>
              )}
            </button>
          )}

          {filledCount > 0 && (
            <button
              type="button"
              onClick={onReset}
              title="Alle Eingaben zurücksetzen"
              aria-label="Alle Eingaben zurücksetzen"
              className="hbs-btn-base hbs-btn-secondary min-w-[44px] min-h-[44px] px-2.5 rounded-2xl inline-flex items-center justify-center text-hbs-slate-muted hover:text-red-600 cursor-pointer shadow-md"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
