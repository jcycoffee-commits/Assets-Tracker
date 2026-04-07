
import React from 'react';
import { useModal } from '../../contexts/ModalContext';
import { Modal } from '../ui/Modal';

export const AppModalsRenderer: React.FC = () => {
  const { modalState, closeModal } = useModal();

  if (!modalState.isOpen) {
    return null;
  }

  return (
    <Modal
      isOpen={modalState.isOpen}
      onClose={closeModal}
      title={modalState.title}
      size={modalState.size}
    >
      {modalState.content}
    </Modal>
  );
};
