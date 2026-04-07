
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'; // Changed imports to v6/v7
import { Layout } from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { AccountsPage } from './pages/AccountsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ThemeProvider } from './contexts/ThemeContext';
import { DataProvider } from './contexts/DataContext';
import { CustomItemAppearanceProvider } from './contexts/CustomItemAppearanceContext';
import { ModalProvider } from './contexts/ModalContext';
import { NotificationProvider } from './contexts/NotificationContext';
// Removed: import { LanguageProvider } from './contexts/LanguageContext';
import { AppModalsRenderer } from './components/layout/AppModalsRenderer';
import { useLocalStorage } from './hooks/useLocalStorage';
import { SAMPLE_DATA_INFO_DISMISSED_KEY } from './constants';
import { SampleDataInfoModal } from './components/modals/SampleDataInfoModal';

function App() {
  const [hasDismissedSampleInfo, setHasDismissedSampleInfo] = useLocalStorage<boolean>(SAMPLE_DATA_INFO_DISMISSED_KEY, false);
  const [isSampleInfoModalOpen, setIsSampleInfoModalOpen] = useState<boolean>(!hasDismissedSampleInfo);

  useEffect(() => {
    const setVisualViewportHeight = () => {
      // document.documentElement is <html>
      document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
    };

    setVisualViewportHeight(); // Set initially

    window.addEventListener('resize', setVisualViewportHeight);
    window.addEventListener('orientationchange', setVisualViewportHeight); // Important for mobile

    return () => { // Cleanup
      window.removeEventListener('resize', setVisualViewportHeight);
      window.removeEventListener('orientationchange', setVisualViewportHeight);
    };
  }, []);

  const handleDismissSampleInfoPermanently = () => {
    setHasDismissedSampleInfo(true);
    setIsSampleInfoModalOpen(false);
  };

  const handleCloseSampleInfoTemporarily = () => {
    setIsSampleInfoModalOpen(false);
  };

  return (
    <ThemeProvider>
      <NotificationProvider>
        {/* Removed LanguageProvider wrapper */}
        <DataProvider>
          <CustomItemAppearanceProvider>
            <ModalProvider>
              <HashRouter>
                <Layout>
                  <Routes> {/* Changed Switch to Routes */}
                    <Route path="/" element={<DashboardPage />} /> {/* Used element prop */}
                    <Route path="/accounts" element={<AccountsPage />} />
                    <Route path="/transactions" element={<TransactionsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                    {/* Changed Redirect to Navigate for catch-all */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
                <AppModalsRenderer />
                {!hasDismissedSampleInfo && isSampleInfoModalOpen && (
                  <SampleDataInfoModal
                    isOpen={isSampleInfoModalOpen}
                    onClose={handleCloseSampleInfoTemporarily}
                    onDismissPermanently={handleDismissSampleInfoPermanently}
                  />
                )}
              </HashRouter>
            </ModalProvider>
          </CustomItemAppearanceProvider>
        </DataProvider>
        {/* Removed LanguageProvider wrapper */}
      </NotificationProvider>
    </ThemeProvider>
  );
}

export default App;