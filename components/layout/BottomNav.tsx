
import React from 'react';
import { NavLink } from 'react-router-dom'; 
import { DashboardIcon } from '../icons/DashboardIcon';
import { AccountsIcon } from '../icons/AccountsIcon';
import { TransactionsIcon } from '../icons/TransactionsIcon';
import { SettingsIcon } from '../icons/SettingsIcon';
import { UI_ICON_SIZE } from '../../constants';
// Removed: import { useLanguage } from '../../contexts/LanguageContext';

export const BottomNav: React.FC = () => {
  // Removed: const { t } = useLanguage(); 

  const navItems = [
    { path: '/', label: 'Dashboard', icon: DashboardIcon },
    { path: '/accounts', label: 'Accounts', icon: AccountsIcon },
    { path: '/transactions', label: 'Transactions', icon: TransactionsIcon },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const baseClasses = "flex flex-col items-center justify-center p-2 rounded-md transition-colors";
  const activeClass = "text-accent_green"; // Active state color - CHANGED
  const inactiveClass = "text-gray-700 hover:text-accent_green"; // Inactive state and hover - CHANGED hover to accent_green

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-bright_yellow custom-shadow-nav z-40">
      <div className="container mx-auto flex justify-around items-center h-16 px-2">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"} // 'end' prop for root path to behave like 'exact' in v6
            className={({ isActive }) => 
              `${baseClasses} ${isActive ? activeClass : inactiveClass}`
            }
            aria-label={item.label}
          >
            <item.icon className={UI_ICON_SIZE} />
            <span className="text-xs mt-1">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
};