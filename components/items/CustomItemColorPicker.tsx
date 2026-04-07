
import React from 'react';
import { CUSTOM_ITEM_ICON_COLORS_PALETTE } from '../../constants';
import { DefaultItemIcon } from '../icons/DefaultItemIcon';

interface CustomItemColorPickerProps {
  selectedColor: string;
  onColorSelect: (color: string) => void;
  itemSymbolPreview?: string;
}

export const CustomItemColorPicker: React.FC<CustomItemColorPickerProps> = ({
  selectedColor,
  onColorSelect,
  itemSymbolPreview,
}) => {
  return (
    <div className="my-4 p-3 bg-primary rounded-md border border-border_main">
      <div className="flex items-center mb-3">
        {itemSymbolPreview && (
          <DefaultItemIcon color={selectedColor} className="w-8 h-8 mr-3" />
        )}
        <p className="text-sm text-text_muted">
          {itemSymbolPreview 
            ? `Customize color for ${itemSymbolPreview}:` 
            : 'Choose a color:'}
        </p>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
        {CUSTOM_ITEM_ICON_COLORS_PALETTE.map(color => (
          <button
            key={color}
            type="button"
            title={`Select color ${color}`}
            onClick={() => onColorSelect(color)}
            className={`w-8 h-8 rounded-full focus:outline-none ring-offset-2 ring-offset-primary ${
              selectedColor === color ? 'ring-2 ring-accent_green' : 'hover:ring-1 hover:ring-border_input'
            }`}
            style={{ backgroundColor: color }}
            aria-pressed={selectedColor === color}
          />
        ))}
      </div>
    </div>
  );
};
