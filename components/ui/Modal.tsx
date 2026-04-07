
import React, { useEffect } from 'react';
import { CloseIcon } from '../icons/CloseIcon';
import { UI_ICON_SIZE } from '../../constants';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md', footer }) => {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 p-4 transition-opacity duration-300"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? "modal-title" : undefined}
    >
      <div
        className={`bg-card_bg rounded-lg w-full ${sizeClasses[size]} flex flex-col max-h-[90vh] transform transition-all duration-300 scale-100 opacity-100 card-solid`}
        onClick={(e) => e.stopPropagation()} // Prevent click inside modal from closing it
      >
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-border_main">
            <h2 id="modal-title" className="text-xl font-semibold text-accent_green">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="text-text_muted hover:text-text_main transition-colors"
              aria-label="Close modal"
            >
              <CloseIcon className={UI_ICON_SIZE} />
            </button>
          </div>
        )}
        <div className="p-4 sm:p-6 overflow-y-auto flex-grow">
          {children}
        </div>
        {footer && (
          <div className="p-4 border-t border-border_main">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
