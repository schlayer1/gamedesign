import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { StudioStage } from './components/StudioStage';
import { TopBar } from './components/TopBar';
import { StationCard } from './components/StationCard';
import { WelcomeModal } from './components/WelcomeModal';
import { PromptPreviewModal } from './components/PromptPreviewModal';
import { STATIONS } from './data/stations';
import {
  GameDesignAnswers,
  bauePrompt,
  cleanOnIdeenstandChange,
  saubereAntworten,
} from './utils/promptEngine';

const STORAGE_KEY = 'hbs.gamedesign.antworten.v1';

function loadSavedAnswers(): GameDesignAnswers | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? saubereAntworten(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const initialSaved = useMemo(() => loadSavedAnswers(), []);

  const [answers, setAnswers] = useState<GameDesignAnswers>(initialSaved || {});
  const [currentStation, setCurrentStation] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [splashOpen, setSplashOpen] = useState<boolean>(!initialSaved);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(false);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [openedFromSplash, setOpenedFromSplash] = useState<boolean>(false);
  const [notice, setNotice] = useState<string | null>(null);

  const storageErrorShown = useRef(false);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((text: string) => {
    setNotice(text);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
    }, 6500);
  }, []);

  // Show auto-restore toast once if saved data existed
  useEffect(() => {
    if (initialSaved) {
      const t = window.setTimeout(() => {
        showNotice('Letzten Stand automatisch geladen.');
      }, 150);
      return () => window.clearTimeout(t);
    }
  }, [initialSaved, showNotice]);

  // Debounced auto-save (300ms like original)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (Object.keys(answers).length === 0) {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
        }
      } catch {
        if (!storageErrorShown.current) {
          storageErrorShown.current = true;
          showNotice(
            'Dieser Browser speichert nichts — vermutlich ein privates Fenster. Das Labor läuft weiter. Sichere deine Antworten am Ende über den Knopf.'
          );
        }
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [answers, showNotice]);

  const promptText = useMemo(() => bauePrompt(answers), [answers]);

  const goToStation = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(index, STATIONS.length - 1));
    setCurrentStation((prev) => {
      setDirection(clamped >= prev ? 1 : -1);
      return clamped;
    });
  }, []);

  const handleUpdateField = useCallback((id: keyof GameDesignAnswers, value: unknown) => {
    setAnswers((prev) => {
      let next: GameDesignAnswers = { ...prev };
      if (
        value === undefined ||
        value === null ||
        value === '' ||
        (Array.isArray(value) && value.length === 0)
      ) {
        delete next[id];
      } else {
        (next as Record<string, unknown>)[id] = value;
      }

      if (id === 'ideenstand') {
        next = cleanOnIdeenstandChange(next, typeof value === 'string' ? value : undefined);
      }
      return next;
    });
  }, []);

  const copyPrompt = useCallback(
    (fallbackEl: HTMLElement | null = null) => {
      const selectFallback = () => {
        if (fallbackEl) {
          const range = document.createRange();
          range.selectNodeContents(fallbackEl);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
          showNotice(
            'Dieser Browser lässt kein automatisches Kopieren zu. Der Text ist markiert — jetzt Strg+C drücken (am Mac: Cmd+C).'
          );
        } else {
          showNotice('Kopieren nicht möglich. Bitte Text manuell markieren.');
        }
      };

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(promptText).then(
            () => showNotice('Prompt kopiert.'),
            () => selectFallback()
          );
        } else {
          selectFallback();
        }
      } catch {
        selectFallback();
      }
    },
    [promptText, showNotice]
  );

  const downloadFile = useCallback(
    (content: string, filename: string, mimeType: string) => {
      try {
        const url = URL.createObjectURL(
          new Blob([content], { type: `${mimeType};charset=utf-8` })
        );
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showNotice(`Gesichert als ${filename}.`);
      } catch {
        showNotice(
          'Das Sichern hat nicht geklappt. Markiere den Text und kopiere ihn von Hand.'
        );
      }
    },
    [showNotice]
  );

  const handleLoadAnswersFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        let cleaned: GameDesignAnswers | null = null;
        try {
          cleaned = saubereAntworten(JSON.parse(String(reader.result)));
        } catch {
          cleaned = null;
        }
        if (!cleaned) {
          showNotice(
            'Diese Datei konnte ich nicht lesen. Deine bisherigen Antworten bleiben stehen.'
          );
          return;
        }
        setAnswers(cleaned);
        setSplashOpen(false);
        goToStation(0);
        showNotice('Antworten geladen.');
      };
      reader.onerror = () => {
        showNotice(
          'Diese Datei konnte ich nicht lesen. Deine bisherigen Antworten bleiben stehen.'
        );
      };
      reader.readAsText(file);
    },
    [goToStation, showNotice]
  );

  const handleReset = useCallback(() => {
    setAnswers({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setSplashOpen(false);
    goToStation(0);
    showNotice('Alle Eingaben zurückgesetzt.');
  }, [goToStation, showNotice]);

  // Global keyboard shortcuts matching original
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (welcomeOpen) {
          setWelcomeOpen(false);
          if (openedFromSplash) {
            setOpenedFromSplash(false);
            setSplashOpen(false);
          }
        } else if (previewOpen) {
          setPreviewOpen(false);
        }
        return;
      }

      if (splashOpen && !welcomeOpen && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setOpenedFromSplash(true);
        setSplashOpen(false);
        setWelcomeOpen(true);
        return;
      }

      if (welcomeOpen || previewOpen || splashOpen) return;

      const active = document.activeElement as HTMLElement | null;
      const inTextField =
        active &&
        (active.tagName === 'TEXTAREA' ||
          (active.tagName === 'INPUT' && (active as HTMLInputElement).type === 'text'));

      if (inTextField && e.key === 'Enter') return;

      if (
        e.key === 'ArrowRight' ||
        (e.key === 'Enter' && !inTextField && active?.tagName !== 'BUTTON')
      ) {
        e.preventDefault();
        goToStation(currentStation + 1);
      } else if (e.key === 'ArrowLeft' && !inTextField) {
        e.preventDefault();
        goToStation(currentStation - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStation, goToStation, openedFromSplash, previewOpen, splashOpen, welcomeOpen]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <StudioStage
        currentStation={currentStation}
        splashOpen={splashOpen}
        onAdvanceFromSplash={() => {
          setOpenedFromSplash(true);
          setSplashOpen(false);
          setWelcomeOpen(true);
        }}
      />

      <TopBar
        currentStation={currentStation}
        answers={answers}
        splashOpen={splashOpen}
        onSelectStation={goToStation}
        onOpenWelcome={() => {
          setOpenedFromSplash(false);
          setWelcomeOpen(true);
        }}
        onOpenPreview={() => setPreviewOpen(true)}
        onReset={handleReset}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed left-1/2 top-16 sm:top-20 -translate-x-1/2 z-50 max-w-[min(36rem,92vw)] px-4 py-2.5 rounded-2xl bg-hbs-slate-dark/95 text-white border border-hbs-teal/50 shadow-xl text-xs sm:text-sm font-medium text-center backdrop-blur-md"
          >
            {notice}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Station Card (shown once past splash) */}
      {!splashOpen && (
        <StationCard
          currentStation={currentStation}
          direction={direction}
          answers={answers}
          promptText={promptText}
          onUpdateField={handleUpdateField}
          onPrev={() => goToStation(currentStation - 1)}
          onNext={() => goToStation(currentStation + 1)}
          onOpenPreview={() => setPreviewOpen(true)}
          onCopyPrompt={copyPrompt}
          onDownloadPrompt={() =>
            downloadFile(promptText, 'game-design-werkstatt-prompt.txt', 'text/plain')
          }
          onDownloadAnswers={() =>
            downloadFile(
              JSON.stringify(answers, null, 2),
              'game-design-werkstatt-antworten.json',
              'application/json'
            )
          }
          onLoadAnswersFile={handleLoadAnswersFile}
          onNotify={showNotice}
        />
      )}

      <WelcomeModal
        isOpen={welcomeOpen}
        onClose={() => {
          setWelcomeOpen(false);
          if (openedFromSplash) {
            setOpenedFromSplash(false);
            setSplashOpen(false);
            goToStation(0);
          }
        }}
      />

      <PromptPreviewModal
        isOpen={previewOpen}
        promptText={promptText}
        onClose={() => setPreviewOpen(false)}
        onCopy={() => copyPrompt(document.getElementById('vorschauText'))}
      />
    </div>
  );
}
