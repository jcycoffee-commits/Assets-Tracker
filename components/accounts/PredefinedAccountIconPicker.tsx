
import React from 'react';
import { PredefinedIcon } from '../../types';
import { UI_ICON_SIZE } from '../../constants'; // Using UI_ICON_SIZE for consistency with other pickers

interface PredefinedAccountIconPickerProps {
  availableIcons: PredefinedIcon[];
  selectedIconKey: string | undefined;
  onIconSelect: (key: string | undefined) => void;
  iconColor?: string; // Color to apply to the icons in the picker
}

export const PredefinedAccountIconPicker: React.FC<PredefinedAccountIconPickerProps> = ({
  availableIcons,
  selectedIconKey,
  onIconSelect,
  iconColor = 'var(--color-text-main)', // Default color for icons in picker
}) => {
  if (!availableIcons || availableIcons.length === 0) return null;

  return (
    <div className="my-4">
      <label className="block text-sm font-medium text-text_muted mb-1">
        Choose an Icon (Optional)
      </label>
      <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 p-2 bg-primary rounded-md border border-border_main">
        {/* Option to clear selection */}
        <button
          type="button"
          title="No icon"
          onClick={() => onIconSelect(undefined)}
          className={`w-10 h-10 flex items-center justify-center rounded-md border-2 ${
            !selectedIconKey ? 'border-accent_green ring-2 ring-accent_green ring-offset-1 ring-offset-primary' : 'border-border_input hover:border-accent_green'
          } bg-card_bg transition-all`}
          aria-pressed={!selectedIconKey}
        >
          <span className="text-xs text-text_muted">None</span>
        </button>
        {availableIcons.map(icon => {
          const IconComponent = icon.component;
          const isSelected = selectedIconKey === icon.key;
          return (
            <button
              key={icon.key}
              type="button"
              title={`Select icon: ${icon.name}`}
              onClick={() => onIconSelect(icon.key)}
              className={`w-10 h-10 flex items-center justify-center rounded-md border-2 ${
                isSelected ? 'border-accent_green ring-2 ring-accent_green ring-offset-1 ring-offset-primary' : 'border-border_input hover:border-accent_green'
              } bg-card_bg transition-all`}
              aria-pressed={isSelected}
            >
              <IconComponent className={UI_ICON_SIZE} color={iconColor} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
