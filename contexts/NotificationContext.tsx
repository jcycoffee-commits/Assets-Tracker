import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'; // Added useEffect
import { NotificationMessage } from '../types';
import { generateId } from '../utils/idGenerator';
import { NOTIFICATION_TIMEOUT } from '../constants';

interface NotificationContextType {
  addNotification: (message: string, type?: NotificationMessage['type']) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  const addNotification = useCallback((message: string, type: NotificationMessage['type'] = 'info') => {
    const id = generateId();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(currentNotifications => currentNotifications.filter(n => n.id !== id));
    }, NOTIFICATION_TIMEOUT);
  }, []);

  return (
    <NotificationContext.Provider value={{ addNotification }}>
      {children}
      <div className="fixed bottom-16 sm:bottom-4 right-4 z-[100] w-full max-w-xs sm:max-w-sm space-y-2">
        {notifications.map(notification => (
          <NotificationToast key={notification.id} notification={notification} 
            onDismiss={() => setNotifications(current => current.filter(n => n.id !== notification.id))} 
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

interface NotificationToastProps {
  notification: NotificationMessage;
  onDismiss: () => void;
}

const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onDismiss }) => {
  const baseClasses = "w-full p-3 rounded-md shadow-lg text-sm font-medium flex justify-between items-center";
  const typeClasses = {
    success: "bg-accent_green text-button_accent_text",
    error: "bg-accent_coral text-white",
    info: "bg-card_bg text-text_main border border-border_main"
  };

  useEffect(() => {
    const timer = setTimeout(onDismiss, NOTIFICATION_TIMEOUT);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className={`${baseClasses} ${typeClasses[notification.type]}`} role="alert">
      <span>{notification.message}</span>
      <button onClick={onDismiss} className="ml-2 text-current opacity-70 hover:opacity-100">&times;</button>
    </div>
  );
};

export const useNotification = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};