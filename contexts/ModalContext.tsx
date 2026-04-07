
import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
// Removed: import { Modal } from '../components/ui/Modal'; // Modal UI will be rendered by a dedicated component
import { ModalState } from '../types';

interface ModalContextType {
  modalState: ModalState; // Expose modalState
  openModal: (title: string, content: ReactNode, size?: ModalState['size']) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [modalState, setModalState] = useState<ModalState>({ isOpen: false, content: null });

  const openModal = useCallback((title: string, content: ReactNode, size: ModalState['size'] = 'md') => {
    setModalState({ isOpen: true, title, content, size });
  }, []);

  const closeModal = useCallback(() => {
    // Keep content in state until modal is fully closed to allow for exit animations if Modal component handles it
    setModalState(prev => ({ ...prev, isOpen: false })); 
  }, []);

  // To truly clear content after a potential animation, Modal component could call a different callback
  // or ModalProvider could use a useEffect with a timer after isOpen becomes false.
  // For now, this is simpler: content clears when modal is to be closed.

  return (
    <ModalContext.Provider value={{ modalState, openModal, closeModal }}>
      {children}
      {/* The Modal UI rendering is removed from here */}
    </ModalContext.Provider>
  );
};

export const useModal = (): ModalContextType => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};
