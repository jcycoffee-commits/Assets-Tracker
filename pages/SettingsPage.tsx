
import React, { useState, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useData } from '../contexts/DataContext';
import { useCustomItemAppearance } from '../contexts/CustomItemAppearanceContext';
import { useNotification } from '../contexts/NotificationContext';
import { useModal } from '../contexts/ModalContext';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { Button } from '../components/ui/Button';
import { DownloadIcon } from '../components/icons/DownloadIcon';
import { UploadIcon } from '../components/icons/UploadIcon';
import { TrashIcon } from '../components/icons/TrashIcon';
import { EyeIcon } from '../components/icons/EyeIcon';
import { InformationCircleIcon } from '../components/icons/InformationCircleIcon';
import { BookOpenIcon } from '../components/icons/BookOpenIcon';
import { ShieldCheckIcon } from '../components/icons/ShieldCheckIcon';
import { createBackupJson, saveBackupToFile, parseBackupFile } from '../utils/backupRestoreUtils';
import { UI_ICON_SIZE } from '../constants';

export const SettingsPage: React.FC = () => {
  const { isDayMode, toggleTheme } = useTheme();
  const { accounts, transactions, loadBackupData: loadDataContextData, clearAllData: clearDataContextData } = useData();
  const { customAppearances, setCustomItemAppearance, clearCustomItemAppearance } = useCustomItemAppearance(); 
  const { addNotification } = useNotification();
  const { openModal, closeModal } = useModal();
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  const handleCreateBackup = async () => {
    const jsonData = createBackupJson(accounts, transactions, customAppearances);
    const result = await saveBackupToFile(jsonData);
    const fileNameFromResult = result.message.split(' ').pop() || 'backup.json';
    if (result.success) {
      addNotification(`Backup saved as ${fileNameFromResult}`, 'success');
    } else {
      const message = result.message.includes('cancelled') ? "Backup save cancelled by user." : `Error saving backup: ${result.message}`;
      addNotification(message, result.message.includes('cancelled') ? 'info' : 'error');
    }
  };

  const handleRestoreFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!window.confirm("Restoring from a backup will overwrite ALL existing data. Are you sure you want to proceed?")) {
        if (fileInputRef.current) fileInputRef.current.value = ""; 
        return;
      }
      setIsRestoring(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parseResult = parseBackupFile(content);
          if (parseResult.success && parseResult.data) {
            clearDataContextData(); 
            // Clear existing custom appearances before loading new ones
            Object.keys(customAppearances).forEach(symbol => clearCustomItemAppearance(symbol));

            loadDataContextData({ accounts: parseResult.data.accounts, transactions: parseResult.data.transactions });
            
            Object.entries(parseResult.data.customItemAppearances).forEach(([symbol, appearance]) => {
                setCustomItemAppearance(symbol, appearance);
            });
            addNotification("Data restored successfully from backup.", 'success');
          } else {
            addNotification(`Failed to restore backup: ${parseResult.error || 'Unknown error'}`, 'error');
          }
        } catch (error: any) {
          addNotification(`Failed to restore backup: ${error.message }`, 'error');
        } finally {
          setIsRestoring(false);
          if (fileInputRef.current) fileInputRef.current.value = ""; 
        }
      };
      reader.onerror = () => {
        addNotification("Error reading backup file.", 'error');
        setIsRestoring(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      };
      reader.readAsText(file);
    }
  };
  
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleClearAllData = () => {
    if (window.confirm("DANGER! This will delete ALL your accounts, transactions, and custom item settings. This action is irreversible. Are you absolutely sure?")) {
      if (window.confirm("SECOND CONFIRMATION: Please confirm you want to erase everything. There is no undo.")) {
        clearDataContextData();
        Object.keys(customAppearances).forEach(key => clearCustomItemAppearance(key));
        addNotification("All application data has been cleared.", 'success');
      } else {
        addNotification("Clear data cancelled (second confirmation).", 'info');
      }
    } else {
      addNotification("Clear data cancelled (first confirmation).", 'info');
    }
  };

  const userManualContent = (
    <div className="text-sm text-text_main space-y-3">
        <h3 className="text-lg font-semibold text-accent_green">Welcome to Assets Tracker!</h3>
        <p>This app helps you remember all your important things and how much you have.</p>

        <h4 className="font-semibold text-text_main mt-2">1. Making a Pocket (Account):</h4>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Think of a pocket where you keep one type of thing (like your piggy bank money, or your game points).</li>
            <li>Go to the "Accounts" page (it looks like a little wallet on the bottom bar).</li>
            <li>Tap the "New Account" button.</li>
            <li>Give your pocket a name (like "My Savings" or "Digital Coins").</li>
            <li>Choose a color for your pocket!</li>
            <li>Tap "Create Account". Now you have a new pocket!</li>
        </ul>

        <h4 className="font-semibold text-text_main mt-2">2. Putting Things In or Taking Things Out (Transactions):</h4>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Let's say you got more money for your savings.</li>
            <li>Go to the "Transactions" page (it has arrows going in and out, on the bottom bar).</li>
            <li>Tap "New Transaction".</li>
            <li>Choose your pocket (like "My Savings").</li>
            <li>Say what you're putting in (like "USD" for dollars, or "POINTS" for game points). You can make up any name!</li>
            <li>Say how much (like "10").</li>
            <li>Choose "IN" because it's going IN.</li>
            <li>Tap "Add Transaction".</li>
            <li>If you SPEND or USE something, do the same but choose "OUT".</li>
        </ul>

        <h4 className="font-semibold text-text_main mt-2">3. Seeing All Your Stuff (Dashboard):</h4>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Go to the "Dashboard" (it looks like a little house with a graph, on the bottom bar).</li>
            <li>Here you can see:
                <ul className="list-circle list-inside pl-4">
                  <li>How much you have of EACH thing (like total "USD" from all your pockets).</li>
                  <li>A list of your pockets and what's mainly in them.</li>
                </ul>
            </li>
        </ul>

        <h4 className="font-semibold text-text_main mt-2">4. What's Special About This App?</h4>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>If you have "USD" in "Pocket A" AND "USD" in "Pocket B", this app shows you your TOTAL "USD" all together!</li>
            <li>It also shows you how much "USD" is in each pocket. Super smart!</li>
        </ul>

        <h4 className="font-semibold text-text_main mt-2">5. Settings (The Gear Icon):</h4>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li>Change how the app looks (Day or Night).</li>
            <li>Make a copy of all your lists (Backup).</li>
            <li>Load your lists from a copy you saved (Restore).</li>
            <li>Read this User Manual again!</li>
            <li>Check our Privacy Statement & Disclaimer.</li>
        </ul>
        <p className="mt-2">That's it! Now you're an Assets Tracker expert!</p>
    </div>
  );

  const privacyStatementContent = (
    <div className="text-sm text-text_main space-y-3">
        <h3 className="text-lg font-semibold text-accent_green">Privacy Statement</h3>
        <p>Assets Tracker is designed with your privacy as a top priority.</p>
        <ul className="list-disc list-inside space-y-1 pl-4">
            <li><strong>Offline First:</strong> This application operates entirely offline. Your data is stored exclusively on your device's local storage.</li>
            <li><strong>No Data Collection:</strong> We do <strong>not</strong> collect, store, transmit, or share any of your personal or financial data. All information you enter into Assets Tracker remains on your device.</li>
            <li><strong>No User Accounts:</strong> The app does not require you to create an online account.</li>
            <li><strong>No Internet Connection Required for Core Functionality:</strong> You can use all core features of Assets Tracker without an internet connection.</li>
            <li><strong>You Are In Control:</strong> You are responsible for your data. You can back it up and delete it as you see fit using the app's features.</li>
        </ul>
        <p className="mt-3">We believe in giving you full control over your information. This app is built to be a private, personal tool.</p>
    </div>
  );

  const disclaimerContent = (
    <div className="text-sm text-text_main space-y-3">
        <h3 className="text-lg font-semibold text-accent_green">Disclaimer</h3>
        <ul className="list-disc list-inside space-y-1 pl-4">
             <li><strong>For Informational Purposes Only:</strong> Assets Tracker is provided as a tool to help you organize and track your assets. It is not intended to provide financial, investment, legal, or tax advice.</li>
            <li><strong>Data Responsibility:</strong> You are solely responsible for the data you enter and manage within Assets Tracker. Since all data is stored locally on your device, you are also responsible for backing up your data using the app's backup feature to prevent data loss due to device failure, app uninstallation, or other unforeseen circumstances.</li>
            <li><strong>No Financial Advice:</strong> Assets Tracker is a tool for tracking assets and transactions. It does not provide financial, investment, or legal advice.</li>
            <li><strong>Accuracy of Information:</strong> While we strive to ensure the app functions correctly, we are not responsible for inaccuracies in calculations or data representation that may arise from user input errors or unforeseen software bugs. Please double-check critical information.</li>
            <li><strong>Use at Your Own Risk:</strong> You use Assets Tracker at your own risk. We are not liable for any loss or damage arising from the use of this application.</li>
        </ul>
        <p className="mt-3">By using Assets Tracker, you acknowledge and agree to these terms.</p>
    </div>
  );

  const handleOpenUserManual = () => {
    openModal("User Manual", userManualContent, 'lg');
  };

  const handleOpenPrivacyStatement = () => {
    openModal("Privacy Statement", privacyStatementContent, 'lg');
  };
  
  const handleOpenDisclaimer = () => {
    openModal("Disclaimer", disclaimerContent, 'lg');
  };


  return (
    <div>
      <h2 className="text-2xl font-semibold text-accent_green text-solid mb-6">Settings</h2>
      <div className="space-y-8">
        {/* Appearance Section */}
        <section className="bg-card_bg p-4 sm:p-6 rounded-lg card-solid">
          <h3 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main flex items-center gap-x-2">
            <EyeIcon className={UI_ICON_SIZE} />
            Appearance
          </h3>
          <ToggleSwitch
            id="themeToggle"
            label={isDayMode ? "Day Mode" : "Dark Mode"}
            checked={isDayMode}
            onChange={toggleTheme}
            srLabel="Toggle application theme"
          />
        </section>
        
        {/* Help & Information Section */}
        <section className="bg-card_bg p-4 sm:p-6 rounded-lg card-solid">
          <h3 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main flex items-center gap-x-2">
            <InformationCircleIcon className={UI_ICON_SIZE} />
            Help & Information
          </h3>
          <div className="space-y-3">
            <Button onClick={handleOpenUserManual} leftIcon={<BookOpenIcon className={UI_ICON_SIZE}/>} variant="secondary" className="w-full justify-start text-left">
              User Manual
            </Button>
            <Button onClick={handleOpenPrivacyStatement} leftIcon={<ShieldCheckIcon className={UI_ICON_SIZE}/>} variant="secondary" className="w-full justify-start text-left">
              Privacy Statement
            </Button>
            <Button onClick={handleOpenDisclaimer} leftIcon={<InformationCircleIcon className={UI_ICON_SIZE}/>} variant="secondary" className="w-full justify-start text-left">
              Disclaimer
            </Button>
          </div>
        </section>

        {/* Backup Data Section */}
        <section className="bg-card_bg p-4 sm:p-6 rounded-lg card-solid">
          <h3 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main flex items-center gap-x-2">
            <DownloadIcon className={UI_ICON_SIZE} />
            Backup Data
          </h3>
          <p className="text-sm text-text_muted mb-4">
            Create a JSON file backup of all your accounts, transactions, and custom item appearances. Keep this file safe.
          </p>
          <Button onClick={handleCreateBackup} leftIcon={<DownloadIcon className={UI_ICON_SIZE}/>} variant="secondary">
            Create & Download Backup
          </Button>
        </section>

        {/* Restore Data Section */}
        <section className="bg-card_bg p-4 sm:p-6 rounded-lg card-solid">
          <h3 className="text-xl font-semibold text-text_main text-solid mb-3 pb-2 border-b border-border_main flex items-center gap-x-2">
            <UploadIcon className={UI_ICON_SIZE} />
            Restore Data
          </h3>
          <div className="p-3 mb-4 border border-accent_coral bg-accent_coral bg-opacity-10 rounded-md">
            <p className="text-sm text-black font-semibold">Restoring from a backup will overwrite ALL existing data. Are you sure you want to proceed?</p>
          </div>
          <input
            type="file"
            accept=".json"
            onChange={handleRestoreFileSelect}
            ref={fileInputRef}
            className="hidden"
            disabled={isRestoring}
          />
          <Button onClick={triggerFileInput} leftIcon={<UploadIcon className={UI_ICON_SIZE}/>} variant="outline" disabled={isRestoring}>
            {isRestoring ? "Restoring..." : "Select Backup File & Restore"}
          </Button>
        </section>

        {/* Reset Application Section */}
        <section className="bg-card_bg p-4 sm:p-6 rounded-lg card-solid">
          <h3 className="text-xl font-semibold text-accent_coral text-solid mb-3 pb-2 border-b border-border_main flex items-center gap-x-2">
            <TrashIcon className={`${UI_ICON_SIZE} text-accent_coral`} />
            Reset Application
          </h3>
          <div className="p-3 mb-4 border border-red-500 bg-red-500 bg-opacity-10 rounded-md">
            <p className="text-sm text-red-400 font-semibold">DANGER ZONE: This will permanently delete all your accounts, transactions, and settings. This action is irreversible.</p>
          </div>
          <Button onClick={handleClearAllData} leftIcon={<TrashIcon className={UI_ICON_SIZE}/>} variant="danger">
            Clear All Application Data
          </Button>
        </section>
      </div>
    </div>
  );
};
