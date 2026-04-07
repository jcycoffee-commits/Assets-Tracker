
import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ToggleSwitch } from '../ui/ToggleSwitch';
import { InformationCircleIcon } from '../icons/InformationCircleIcon';
import { UI_ICON_SIZE } from '../../constants';

interface SampleDataInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDismissPermanently: () => void;
}

export const SampleDataInfoModal: React.FC<SampleDataInfoModalProps> = ({ isOpen, onClose, onDismissPermanently }) => {
  const [dontShowAgain, setDontShowAgain] = useState(true); // Default to checked

  const handleConfirm = () => {
    if (dontShowAgain) {
      onDismissPermanently();
    } else {
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleConfirm} // Clicking backdrop or X button will respect the checkbox state
      title="Welcome & Quick Tour!"
      size="md"
      footer={
        <div className="flex justify-end">
          <Button onClick={handleConfirm} leftIcon={<InformationCircleIcon className="w-5 h-5"/>}>Got it!</Button>
        </div>
      }
    >
      <div className="space-y-4 text-sm text-text_main">
        <p>
          To help you get started, we've pre-filled some <strong className="text-accent_green">sample accounts and transactions</strong>.
          This gives you a quick overview of how the app organises your assets.
        </p>
        <p>
          Feel free to explore! You can delete these samples anytime from the 'Accounts' page 
          (tap an account card, then use the <strong className="text-accent_coral">trash icon</strong>) 
          to begin tracking your own assets.
        </p>
        <div className="mt-5 pt-3 border-t border-border_main">
          <ToggleSwitch
            id="dontShowSampleInfoAgain"
            label="Don't show this message again"
            checked={dontShowAgain}
            onChange={setDontShowAgain}
            srLabel="Don't show sample data information message again"
          />
        </div>
      </div>
    </Modal>
  );
};
