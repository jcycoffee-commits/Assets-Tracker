
import React, { useState } from 'react';
import { APP_SUBTITLE, UI_ICON_SIZE } from '../../constants'; 
import { SearchIcon } from '../icons/SearchIcon';
import { CloseIcon } from '../icons/CloseIcon';
import { GlobalSearch } from '../search/GlobalSearch';
import { Tooltip } from '../ui/Tooltip';
import { CalculatorIcon } from '../icons/CalculatorIcon'; // Import new icon
import { BarChartIcon } from '../icons/BarChartIcon'; // Import new icon

// The new display name as per user request
const APP_DISPLAY_NAME = "Assets Trackers";

export const Header: React.FC = () => {
  const [isSearchActive, setIsSearchActive] = useState(false);

  const toggleSearch = () => {
    setIsSearchActive(!isSearchActive);
  };

  return (
    <header className="sticky top-0 z-40 bg-header_bg py-3 px-4 text-center custom-shadow-header">
      <div className="relative flex items-center justify-between">
        <div className="flex-1 min-w-0">
           <h1 className="text-2xl sm:text-3xl md:text-4xl font-header_title font-black text-header-title-effect tracking-wide py-1 flex justify-center items-center flex-wrap"> {/* Changed items-baseline to items-center */}
            <CalculatorIcon className={`${UI_ICON_SIZE} mr-2`} /> {/* Added CalculatorIcon */}
            {/* Render the new display name, splitting by words for consistent layout if multi-word */}
            {APP_DISPLAY_NAME.split(' ').map((word, wordIndex) => (
              <span key={wordIndex} className={wordIndex > 0 ? 'ml-2 md:ml-3' : ''}> {/* Adjusted margin for smaller font */}
                {word}
              </span>
            ))}
            <BarChartIcon className={`${UI_ICON_SIZE} ml-2`} /> {/* Added BarChartIcon */}
          </h1>
          <p className="text-xs sm:text-sm text-gray-700">{APP_SUBTITLE}</p>
        </div>
        
        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center">
          <Tooltip text={isSearchActive ? "Close Search" : "Search"}>
            <button
              onClick={toggleSearch}
              className="p-2 text-gray-700 hover:text-black focus:outline-none focus:ring-2 focus:ring-gray-500 rounded-full border-2 border-current"
              aria-label={isSearchActive ? "Close search bar" : "Open search bar"}
              aria-expanded={isSearchActive}
            >
              {isSearchActive ? <CloseIcon className={UI_ICON_SIZE} /> : <SearchIcon className={UI_ICON_SIZE} />}
            </button>
          </Tooltip>
        </div>
      </div>
      
      <GlobalSearch isActive={isSearchActive} onClose={() => setIsSearchActive(false)} />
    </header>
  );
};
