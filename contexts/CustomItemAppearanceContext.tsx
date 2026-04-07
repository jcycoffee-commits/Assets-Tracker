
import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { CustomItemAppearanceMap, CustomItemAppearanceData } from '../types';
import { CUSTOM_APPEARANCES_STORAGE_KEY, ITEM_DATA, FALLBACK_DEFAULT_COLOR } from '../constants'; // Added FALLBACK_DEFAULT_COLOR

interface CustomItemAppearanceContextType {
  customAppearances: CustomItemAppearanceMap;
  setCustomItemAppearance: (itemSymbol: string, appearance: Partial<CustomItemAppearanceData>) => void;
  getItemAppearance: (itemSymbol: string) => CustomItemAppearanceData; // Changed from getItemColor
  clearCustomItemAppearance: (itemSymbol: string) => void;
}

const CustomItemAppearanceContext = createContext<CustomItemAppearanceContextType | undefined>(undefined);

export const CustomItemAppearanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customAppearances, setCustomAppearances] = useLocalStorage<CustomItemAppearanceMap>(
    CUSTOM_APPEARANCES_STORAGE_KEY,
    {}
  );

  const setCustomItemAppearance = (itemSymbol: string, appearanceChanges: Partial<CustomItemAppearanceData>) => {
    const upperSymbol = itemSymbol.toUpperCase().trim();
    if (!upperSymbol) return;

    setCustomAppearances(prev => {
      const existingAppearance = prev[upperSymbol] || {};
      const newAppearance: CustomItemAppearanceData = { ...existingAppearance };

      if (appearanceChanges.imageDataUrl !== undefined) {
        newAppearance.imageDataUrl = appearanceChanges.imageDataUrl;
        // If image is set, clear vectorIconKey. Color can remain as a potential background or removed.
        delete newAppearance.vectorIconKey;
        if (appearanceChanges.imageDataUrl === null) delete newAppearance.imageDataUrl; // Allow clearing
      } else if (appearanceChanges.vectorIconKey !== undefined) {
        newAppearance.vectorIconKey = appearanceChanges.vectorIconKey;
        // If vector icon is set, clear imageDataUrl. Color can be used for the vector icon.
        delete newAppearance.imageDataUrl;
         if (appearanceChanges.vectorIconKey === null) delete newAppearance.vectorIconKey; // Allow clearing
      }
      
      // Color is handled separately: it can exist with a vector icon (to color it)
      // or as a fallback if no image/vector.
      if (appearanceChanges.color !== undefined) {
        newAppearance.color = appearanceChanges.color;
        if (appearanceChanges.color === null) delete newAppearance.color; // Allow clearing
      }
      
      // If all are cleared, remove the entry
      if (Object.keys(newAppearance).length === 0) {
        const updatedPrev = {...prev};
        delete updatedPrev[upperSymbol];
        return updatedPrev;
      }

      return {
        ...prev,
        [upperSymbol]: newAppearance,
      };
    });
  };
  
  const clearCustomItemAppearance = (itemSymbol: string) => {
    const upperSymbol = itemSymbol.toUpperCase().trim();
    if (!upperSymbol) return;
    setCustomAppearances(prev => {
        const newState = {...prev};
        delete newState[upperSymbol];
        return newState;
    });
  };

  const getItemAppearance = (itemSymbol: string): CustomItemAppearanceData => {
    const upperSymbol = itemSymbol.toUpperCase().trim();
    const custom = customAppearances[upperSymbol];

    let finalColor = FALLBACK_DEFAULT_COLOR; // Use FALLBACK_DEFAULT_COLOR
    const predefinedItem = ITEM_DATA[upperSymbol];
    if (predefinedItem) {
      finalColor = predefinedItem.defaultColor;
    }

    if (custom) {
      // If custom appearance exists, it might override the default color or provide image/vector
      return {
        imageDataUrl: custom.imageDataUrl,
        vectorIconKey: custom.vectorIconKey,
        color: custom.color || finalColor, // Use custom color if set, else the determined default/predefined
      };
    }
    
    return { color: finalColor }; // Fallback to predefined/default color, no image/vector
  };

  return (
    <CustomItemAppearanceContext.Provider value={{ customAppearances, setCustomItemAppearance, getItemAppearance, clearCustomItemAppearance }}>
      {children}
    </CustomItemAppearanceContext.Provider>
  );
};

export const useCustomItemAppearance = (): CustomItemAppearanceContextType => {
  const context = useContext(CustomItemAppearanceContext);
  if (context === undefined) {
    throw new Error('useCustomItemAppearance must be used within a CustomItemAppearanceProvider');
  }
  return context;
};
