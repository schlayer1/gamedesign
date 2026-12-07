import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  FileJson,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  STATION_CAMERAS,
  STATIONS,
  StationField,
} from '../data/stations';
import {
  GameDesignAnswers,
  WEICH_GRENZE,
  bauePrompt,
  leer,
} from '../utils/promptEngine';
import { KitButton } from './ui/Primitives';

interface StationCardProps {
  currentStation: number;
  direction: number;
  answers: GameDesignAnswers;
  promptText: string;
  onUpdateField: (id: keyof GameDesignAnswers, value: unknown) => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenPreview: () => void;
  onCopyPrompt: (fallbackRef: HTMLElement | null) => void;
  onDownloadPrompt: () => void;
  onDownloadAnswers: () => void;
  onLoadAnswersFile: (file: File) => void;
  onNotify: (msg: string) => void;
}

export const StationCard: React.FC<StationCardProps> = ({
  currentStation,
  direction,
  answers,
  promptText,
  onUpdateField,
  onPrev,
  onNext,
  onOpenPreview,
  onCopyPrompt,
  onDownloadPrompt,
  onDownloadAnswers,
  onLoadAnswersFile,
  onNotify,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const promptPreRef = useRef<HTMLPreElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const station = STATIONS[currentStation];
  const cam = STATION_CAMERAS[currentStation];
  const fields = station.felderFuer ? station.felderFuer(answers) : station.felder || [];
  const title = station.titelFuer ? station.titelFuer(answers) : station.titel;
  const isLast = currentStation === STATIONS.length - 1;

  // Debounced character count for large material textarea (300ms like original)
  const [debouncedMaterialLen, setDebouncedMaterialLen] = useState<number>(
    (answers.materialText || '').length
  );
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedMaterialLen((answers.materialText || '').length);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [answers.materialText]);

  // Reset card scroll to top when switching stations
  useEffect(() => {
    if (cardRef.current) {
      cardRef.current.scrollTop = 0;
    }
  }, [currentStation]);

  const toggleMulti = (id: keyof GameDesignAnswers, optionValue: string) => {
    const current = Array.isArray(answers[id]) ? [...(answers[id] as string[])] : [];
    const idx = current.indexOf(optionValue);
    if (idx === -1) current.push(optionValue);
    else current.splice(idx, 1);
    onUpdateField(id, current);
  };

  const toggleSingle = (id: keyof GameDesignAnswers, optionValue: string, isRadio?: boolean) => {
    const current = answers[id];
    if (current === optionValue && isRadio) return;
    onUpdateField(id, current === optionValue ? undefined : optionValue);
  };

  const renderField = (field: StationField, idx: number): React.ReactNode => {
    if (field.wenn && !field.wenn(answers)) return null;

    if (field.art === 'reihe' && field.felder) {
      return (
        <div key={`row-${idx}`} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          {field.felder.map((sub, subIdx) => renderField(sub, subIdx))}
        </div>
      );
    }

    const id = field.id;
    const value = id ? answers[id] : undefined;

    if (field.art === 'text' && id) {
      return (
        <div key={id} className="mb-3 last:mb-0">
          {field.beschriftung && (
            <label
              htmlFor={`f_${id}`}
              className="block text-sm font-semibold text-hbs-slate-dark mb-1.5"
            >
              {field.beschriftung}
            </label>
          )}
          {field.hilfe && (
            <p className="text-xs sm:text-sm text-hbs-slate-muted mb-1.5 leading-relaxed">
              {field.hilfe}
            </p>
          )}
          <input
            id={`f_${id}`}
            type="text"
            value={typeof value === 'string' ? value : ''}
            placeholder={field.platzhalter || ''}
            onChange={(e) => onUpdateField(id, e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-hbs-blue/25 bg-white px-3.5 py-2.5 text-sm sm:text-base text-hbs-slate-dark placeholder:text-hbs-slate-light/70 focus:outline-none focus:ring-2 focus:ring-hbs-blue/40 focus:border-hbs-blue shadow-xs"
          />
        </div>
      );
    }

    if (field.art === 'textarea' && id) {
      return (
        <div key={id} className="mb-3">
          {field.beschriftung && (
            <label
              htmlFor={`f_${id}`}
              className="block text-sm font-semibold text-hbs-slate-dark mb-1"
            >
              {field.beschriftung}
            </label>
          )}
          {field.hilfe && (
            <p className="text-xs sm:text-sm text-hbs-slate-muted mb-1.5 leading-relaxed">
              {field.hilfe}
            </p>
          )}
          <textarea
            id={`f_${id}`}
            rows={2}
            value={typeof value === 'string' ? value : ''}
            placeholder={field.platzhalter || ''}
            onChange={(e) => onUpdateField(id, e.target.value)}
            className="w-full min-h-[68px] rounded-xl border border-hbs-blue/25 bg-white px-3.5 py-2 text-sm sm:text-base text-hbs-slate-dark placeholder:text-hbs-slate-light/70 focus:outline-none focus:ring-2 focus:ring-hbs-blue/40 focus:border-hbs-blue shadow-xs resize-y leading-relaxed"
          />
        </div>
      );
    }

    if (field.art === 'einfuegen' && id) {
      const counterText =
        debouncedMaterialLen === 0
          ? `Bis etwa ${WEICH_GRENZE.toLocaleString('de-DE')} Zeichen — ein Gedicht, ein Zeitungsartikel, ein Auszug. Längeres gibst du der KI besser direkt im Chat.`
          : `${debouncedMaterialLen.toLocaleString('de-DE')} von etwa ${WEICH_GRENZE.toLocaleString(
              'de-DE'
            )} Zeichen${
              debouncedMaterialLen > WEICH_GRENZE
                ? ' — das ist reichlich. Es geht trotzdem; Längeres gibst du der KI aber besser direkt im Chat.'
                : ''
            }`;

      return (
        <div key={id} className="mb-4">
          {field.beschriftung && (
            <label
              htmlFor={`f_${id}`}
              className="block text-sm font-semibold text-hbs-slate-dark mb-1.5"
            >
              {field.beschriftung}
            </label>
          )}
          <textarea
            id={`f_${id}`}
            rows={6}
            value={typeof value === 'string' ? value : ''}
            placeholder={field.platzhalter || ''}
            onChange={(e) => onUpdateField(id, e.target.value)}
            className="w-full min-h-[140px] rounded-xl border border-hbs-blue/25 bg-white px-3.5 py-2.5 text-sm sm:text-base text-hbs-slate-dark placeholder:text-hbs-slate-light/70 focus:outline-none focus:ring-2 focus:ring-hbs-blue/40 focus:border-hbs-blue shadow-xs resize-y leading-relaxed"
          />
          <p className="text-xs text-hbs-slate-muted mt-1.5 leading-relaxed">{counterText}</p>
        </div>
      );
    }

    if (field.art === 'schalter' && id) {
      const pressed = value === true;
      return (
        <div key={id} className="mb-4">
          <button
            type="button"
            aria-pressed={pressed}
            onClick={() => onUpdateField(id, pressed ? undefined : true)}
            className={`hbs-chip inline-flex items-center gap-2 ${
              pressed ? 'hbs-chip-active' : ''
            }`}
          >
            {pressed && <Check className="w-4 h-4 shrink-0" />}
            <span>{field.text}</span>
          </button>
        </div>
      );
    }

    if ((field.art === 'mehrfach' || field.art === 'einfach') && id && field.werte) {
      const selected: string[] =
        field.art === 'mehrfach'
          ? Array.isArray(value)
            ? (value as string[])
            : []
          : leer(value)
          ? []
          : [String(value)];

      return (
        <div key={id} className="mb-4">
          {field.beschriftung && (
            <span className="block text-sm font-semibold text-hbs-slate-dark mb-1.5">
              {field.beschriftung}
            </span>
          )}
          {field.hilfe && (
            <p className="text-xs sm:text-sm text-hbs-slate-muted mb-2 leading-relaxed">
              {field.hilfe}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            {field.werte.map((opt) => {
              const v = typeof opt === 'string' ? opt : opt.wert;
              const label = typeof opt === 'string' ? opt : opt.text;
              const active = selected.includes(v);
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    field.art === 'mehrfach' ? toggleMulti(id, v) : toggleSingle(id, v, false)
                  }
                  className={`hbs-chip inline-flex items-center gap-1.5 ${
                    active ? 'hbs-chip-active' : ''
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (field.art === 'karten' && id && field.werte) {
      return (
        <div key={id} className="mb-4">
          {field.beschriftung && (
            <span className="block text-sm font-semibold text-hbs-slate-dark mb-2">
              {field.beschriftung}
            </span>
          )}
          {field.hilfe && (
            <p className="text-xs sm:text-sm text-hbs-slate-muted mb-2 leading-relaxed">
              {field.hilfe}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {field.werte.map((opt) => {
              const v = typeof opt === 'string' ? opt : opt.wert;
              const label = typeof opt === 'string' ? opt : opt.text;
              const active = value === v;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSingle(id, v, true)}
                  className={`hbs-choice-card text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                    active ? 'hbs-choice-card-active' : ''
                  }`}
                >
                  <span
                    className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-hbs-blue border-hbs-blue text-white'
                        : 'border-hbs-blue/35 bg-white'
                    }`}
                  >
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (field.art === 'merke') {
      return (
        <div
          key={`merke-${idx}`}
          className="mb-4 rounded-2xl border border-hbs-teal/30 bg-hbs-teal-light/70 px-4 py-3 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed flex items-start gap-2.5"
        >
          <Sparkles className="w-4 h-4 text-hbs-teal-deep shrink-0 mt-0.5" />
          <span>{field.text}</span>
        </div>
      );
    }

    if (field.art === 'ausgabe') {
      return (
        <div key="ausgabe" className="space-y-4">
          <pre
            ref={promptPreRef}
            id="promptText"
            className="w-full rounded-2xl border border-hbs-blue/20 bg-white p-3.5 sm:p-4 text-xs font-mono-geist leading-relaxed text-hbs-slate-dark whitespace-pre-wrap break-words max-h-[16rem] overflow-y-auto shadow-inner"
          >
            {promptText}
          </pre>

          <div className="flex flex-wrap gap-2">
            <KitButton
              variant="primary"
              onClick={() => onCopyPrompt(promptPreRef.current)}
            >
              <Copy className="w-4 h-4" />
              <span>Prompt kopieren</span>
            </KitButton>

            <KitButton variant="secondary" onClick={onDownloadPrompt}>
              <Download className="w-4 h-4" />
              <span>Als Textdatei sichern</span>
            </KitButton>

            <KitButton variant="secondary" onClick={onDownloadAnswers}>
              <FileJson className="w-4 h-4" />
              <span>Antworten sichern</span>
            </KitButton>

            <KitButton
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4" />
              <span>Antworten laden</span>
            </KitButton>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onLoadAnswersFile(file);
                e.target.value = '';
              }}
            />
          </div>

          <div className="rounded-2xl border border-hbs-blue/25 bg-hbs-blue-soft px-4 py-3 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
            <strong>So geht’s weiter.</strong> Öffne die KI, mit der du arbeitest — Claude,
            ChatGPT, Gemini, egal welche — und füge den Prompt ein. Die KI soll jetzt noch nicht
            sofort programmieren: Sie klärt zuerst nur Wesentliches und übersetzt dann deine
            Lernziele und dein gewünschtes Erleben in konkrete Spielideen. Du kannst Vorschläge
            auswählen, kombinieren oder verwerfen. Wenn das Design steht, bekommst du zunächst
            einen kurzen Umsetzungs- und Asset-Plan. Erst nach deinem ausdrücklichen Okay baut die
            KI den vereinbarten spielbaren Ausschnitt. Danach testest du, bevor Umfang und
            aufwendige Assets wachsen.
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div
      id="kartenraum"
      className="fixed left-0 right-0 bottom-0 top-[72px] md:top-[36%] z-20 flex flex-col items-center justify-end px-2.5 sm:px-6 pb-3 sm:pb-4 pointer-events-none"
    >
      {/* Papierlasche above card (hidden on final output station) */}
      {!station.papier && (
        <div className="w-full max-w-[min(62rem,100%)] flex justify-end pr-3 sm:pr-6 pointer-events-none">
          <button
            type="button"
            id="lasche"
            onClick={onOpenPreview}
            className="pointer-events-auto min-h-[38px] px-4 py-1.5 rounded-t-2xl bg-white/95 hover:bg-white text-xs sm:text-sm font-semibold text-hbs-blue-deep border border-b-0 border-hbs-blue/25 shadow-[0_-6px_18px_rgba(9,29,46,0.18)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-hbs-amber" />
            <span>Prompt jetzt schon ansehen</span>
          </button>
        </div>
      )}

      {/* Main Station Card */}
      <motion.div
        ref={cardRef}
        key={currentStation}
        initial={{ opacity: 0, x: direction >= 0 ? 22 : -22 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={`pointer-events-auto w-full max-w-[min(62rem,100%)] max-h-full overflow-y-auto overscroll-contain p-4 sm:p-5 ${
          station.papier ? 'hbs-paper-card pt-6 sm:pt-7' : 'hbs-card'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="font-mono-geist text-[11px] uppercase tracking-[0.14em] text-hbs-blue-deep font-semibold tabular-nums">
              Station {currentStation + 1} von {STATIONS.length}
            </span>
            <span className="font-mono-geist text-[10px] uppercase tracking-[0.12em] px-2 py-0.5 rounded-full bg-hbs-blue-light text-hbs-blue-deep">
              {cam.name}
            </span>
          </div>
          <span className="hidden sm:inline font-mono-geist text-[10px] uppercase tracking-[0.12em] text-hbs-slate-muted">
            {bauePrompt(answers).length.toLocaleString('de-DE')} Zeichen im Prompt
          </span>
        </div>

        <h1 className="font-outfit font-semibold text-xl sm:text-2xl text-hbs-slate-dark leading-tight">
          {title}
        </h1>
        {station.frage && (
          <p className="text-xs sm:text-sm text-hbs-slate-muted mt-1 mb-4 leading-relaxed">
            {station.frage}
          </p>
        )}
        {!station.frage && <div className="mb-3" />}

        <div>{fields.map((f, i) => renderField(f, i))}</div>

        {/* Bottom Navigation */}
        <div
          id="navi"
          className="mt-4 pt-3.5 border-t border-hbs-blue/15 flex items-center justify-between gap-3"
        >
          <KitButton
            variant="secondary"
            keycap="←"
            disabled={currentStation === 0}
            onClick={onPrev}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Zurück</span>
          </KitButton>

          <KitButton
            variant={isLast ? 'teal' : 'primary'}
            keycap="→"
            onClick={() => {
              if (isLast) {
                onCopyPrompt(promptPreRef.current);
                onNotify('Prompt ist bereit und kopiert — füge ihn jetzt in deine KI ein.');
              } else {
                onNext();
              }
            }}
          >
            <span>{isLast ? 'Fertig & Kopieren' : 'Weiter'}</span>
            {!isLast && <ArrowRight className="w-4 h-4" />}
          </KitButton>
        </div>
      </motion.div>
    </div>
  );
};
