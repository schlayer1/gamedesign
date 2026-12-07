import React from 'react';
import { Copy } from 'lucide-react';
import { KitButton, KitModal } from './ui/Primitives';

interface PromptPreviewModalProps {
  isOpen: boolean;
  promptText: string;
  onClose: () => void;
  onCopy: () => void;
}

export const PromptPreviewModal: React.FC<PromptPreviewModalProps> = ({
  isOpen,
  promptText,
  onClose,
  onCopy,
}) => {
  return (
    <KitModal
      isOpen={isOpen}
      onClose={onClose}
      title="Dein Prompt, Stand jetzt"
      subtitle="Du kannst jederzeit hier aufhören und damit weiterarbeiten. Was du noch offen gelassen hast, steht als Rückfrage drin — die KI hakt dann selbst nach."
      footer={
        <>
          <KitButton variant="secondary" keycap="Esc" onClick={onClose}>
            Schließen
          </KitButton>
          <KitButton variant="primary" onClick={onCopy}>
            <Copy className="w-4 h-4" />
            <span>Prompt kopieren</span>
          </KitButton>
        </>
      }
    >
      <pre
        id="vorschauText"
        className="w-full rounded-2xl border border-hbs-blue/20 bg-white p-3.5 sm:p-4 text-xs font-mono-geist leading-relaxed text-hbs-slate-dark whitespace-pre-wrap break-words max-h-[52vh] overflow-y-auto shadow-inner"
      >
        {promptText}
      </pre>
    </KitModal>
  );
};
