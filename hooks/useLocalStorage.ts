
import { useState, useEffect, Dispatch, SetStateAction } from 'react';
import { useNotification } from '../contexts/NotificationContext'; // Assuming this can be imported if needed for error user-facing notifications

function getValue<T,>(key: string, initialValue: T | (() => T)): T {
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error(`[useLocalStorage] Error parsing localStorage key "${key}" on initial load:`, error);
      // Fall through to initialValue if parsing fails
    }
  }
  if (initialValue instanceof Function) {
    return initialValue();
  }
  return initialValue;
}

export function useLocalStorage<T,>(key: string, initialValue: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => getValue(key, initialValue));
  // const { addNotification } = useNotification(); // Uncomment if you want to use addNotification for user feedback

  useEffect(() => {
    console.log(`[useLocalStorage] useEffect triggered for key: "${key}". Current value to be processed:`, JSON.parse(JSON.stringify(value)));
    try {
      console.log(`[useLocalStorage] Attempting to stringify and set localStorage for key: "${key}"`);
      const stringifiedValue = JSON.stringify(value);
      localStorage.setItem(key, stringifiedValue);
      console.log(`[useLocalStorage] Successfully set localStorage for key: "${key}"`);
    } catch (e: any) {
      console.error(`[useLocalStorage] CRITICAL ERROR setting key "${key}" in localStorage:`, e);
      // Example of how you might add a user-facing notification:
      // addNotification(`Failed to save data for ${key}. Storage might be full or data is invalid. Code: ${e.name}`, 'error');
      
      // For quota errors, which are common:
      if (e.name === 'QuotaExceededError') {
        console.error(`[useLocalStorage] QuotaExceededError: LocalStorage is full. Failed to save key "${key}".`);
        // addNotification('LocalStorage is full. Please free up space or reduce data size.', 'error');
      }
    }
  }, [key, value /*, addNotification */]); // Add addNotification to dependency array if used

  return [value, setValue];
}
