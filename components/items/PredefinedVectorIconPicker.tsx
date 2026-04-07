
import React from 'react';
import { PredefinedIcon } from '../../types';
import { ITEM_ICON_SIZE_MD } from '../../constants';

interface PredefinedVectorIconPickerProps {
  availableIcons: PredefinedIcon[];
  selectedIconKey: string | undefined;
  onIconSelect: (key: string | undefined) => void;
  iconColor?: string; // Optional color to apply to previewed icons
}

export const PredefinedVectorIconPicker: React.FC<PredefinedVectorIconPickerProps> = ({
  availableIcons,
  selectedIconKey,
  onIconSelect,
  iconColor,
}) => {
  if (!availableIcons || availableIcons.length === 0) return null;

  return (
    <div className="my-3">
      <p className="block text-xs font-medium text-text_muted mb-1.5">Or choose a predefined icon:</p>
      <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 p-2 bg-primary rounded-md border border-border_main">
        {/* Option to clear selection / use default color circle */}
        <button
          type="button"
          title="Use default color circle"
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
              <IconComponent className={`${ITEM_ICON_SIZE_MD} text-text_main`} color={iconColor} />
            </button>
          );
        })}
      </div>
    </div>
  );
};