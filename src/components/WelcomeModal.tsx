import React from 'react';
import { KitButton, KitModal } from './ui/Primitives';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STEPS = [
  {
    nr: '1 · Du bringst die Pädagogik mit.',
    text: 'Thema, Lernziel, Material und das gewünschte Lernerlebnis.',
  },
  {
    nr: '2 · Das Labor baut den Startprompt.',
    text: 'Aus deinen Angaben entsteht ein Prompt, der offene Punkte bewusst an die KI weitergibt.',
  },
  {
    nr: '3 · Die KI hilft beim Game Design.',
    text: 'Sie soll dir Rollen, Situationen, Entscheidungen und Spielideen vorschlagen, statt vorauszusetzen, dass du das schon kannst.',
  },
  {
    nr: '4 · Erst danach wird gebaut.',
    text: 'Wenn die Spielidee trägt, entwickelt ihr gemeinsam einen kleinen spielbaren HTML-Prototyp.',
  },
];

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onClose }) => {
  return (
    <KitModal
      isOpen={isOpen}
      onClose={onClose}
      title="Willkommen in der HBS Game Design Werkstatt"
      subtitle="Diese App enthält keine KI. Sie hilft dir dabei, aus einem Lernziel und einer Unterrichtsidee einen starken Startpunkt für das gemeinsame Game Design mit einer KI zu machen."
      footer={
        <KitButton variant="primary" keycap="↵" onClick={onClose}>
          Los geht’s
        </KitButton>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {STEPS.map((step) => (
          <div key={step.nr} className="hbs-subcard p-3.5">
            <div className="text-sm font-bold text-hbs-blue-deep mb-1">{step.nr}</div>
            <p className="text-xs sm:text-sm text-hbs-slate leading-relaxed">{step.text}</p>
          </div>
        ))}
      </div>

      <div className="hbs-warning-banner p-3.5 text-xs sm:text-sm text-hbs-slate-dark leading-relaxed">
        <strong className="font-bold">Wichtig:</strong> Du musst hier noch keine fertige Spielidee
        haben. Wenn dir Game-Design-Wissen fehlt, soll der fertige Prompt die KI genau an dieser
        Stelle zum Mitdenken bringen.
      </div>

      <p className="text-[11px] text-hbs-slate-muted leading-relaxed pt-1 border-t border-hbs-blue/10">
        Heimbürgeschule Kahla • Vorlage adaptiert nach der „Game Design Werkstatt“ (Joana
        Baumgarten-Pfab / RefNetz Digitale Bildung) für das HBS App-Portal. 100 % lokal im
        Browser ohne Datenübertragung.
      </p>
    </KitModal>
  );
};
