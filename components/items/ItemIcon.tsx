
import React from 'react';
import { DefaultItemIcon } from '../icons/DefaultItemIcon';
import { useCustomItemAppearance } from '../../contexts/CustomItemAppearanceContext';
import { PREDEFINED_ITEM_ICONS, ITEM_ICON_SIZE_SM } from '../../constants';

interface ItemIconProps {
  itemSymbol: string;
  className?: string;
  size?: string; // Tailwind size class e.g. w-8 h-8
}

export const ItemIcon: React.FC<ItemIconProps> = ({ itemSymbol, className = '', size = ITEM_ICON_SIZE_SM }) => {
  const { getItemAppearance } = useCustomItemAppearance();
  const appearance = getItemAppearance(itemSymbol);

  if (appearance.imageDataUrl) {
    return (
      <img 
        src={appearance.imageDataUrl} 
        alt={`${itemSymbol} icon`} 
        className={`${size} ${className} object-contain rounded-sm`} 
      />
    );
  }

  if (appearance.vectorIconKey) {
    const PredefinedIconComponent = PREDEFINED_ITEM_ICONS.find(icon => icon.key === appearance.vectorIconKey)?.component;
    if (PredefinedIconComponent) {
      // Pass the item's specific color to the vector icon if available, otherwise it uses its default or currentColor
      return <PredefinedIconComponent className={`${size} ${className}`} color={appearance.color} />;
    }
  }

  // Fallback to default colored circle
  return (
    <DefaultItemIcon color={appearance.color || '#ccc'} className={`${size} ${className}`} />
  );
};