import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppShell } from './components/app/AppShell';
import { DashboardView } from './components/app/DashboardView';
import { MarketplaceView } from './components/app/MarketplaceView';
import { QrScanView } from './components/app/QrScanView';
import { BentoFeatures } from './components/landing/BentoFeatures';
import { FooterSection } from './components/landing/FooterSection';
import { HeroSection } from './components/landing/HeroSection';
import { HowItWorks } from './components/landing/HowItWorks';
import { Navbar } from './components/landing/Navbar';
import { PricingSection } from './components/landing/PricingSection';
import { SolutionsTabs } from './components/landing/SolutionsTabs';
import { InfoModal } from './components/modals/InfoModal';
import { useApp } from './context/AppContext';
import { ToastViewport } from './context/ToastViewport';

export const App: React.FC = () => {
  const { route } = useApp();

  return (
    <>
      <AnimatePresence mode="wait">
        {route.view === 'landing' && (
          <motion.div
            key="view-landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="min-h-screen bg-[#F8FAFC] dark:bg-[#090D16]"
          >
            <Navbar />
            <main>
              <HeroSection />
              <BentoFeatures />
              <HowItWorks />
              <SolutionsTabs />
              <PricingSection />
            </main>
            <FooterSection />
          </motion.div>
        )}

        {route.view === 'app' && (
          <motion.div
            key="view-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <AppShell activeTab={route.tab}>
              <motion.div
                key={route.tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16 }}
              >
                {route.tab === 'dashboard' ? (
                  <DashboardView />
                ) : (
                  <MarketplaceView
                    preselectedEquipmentId={route.preselectedEquipmentId}
                    preselectedSpecialty={route.preselectedSpecialty}
                    preselectedLevel={route.preselectedLevel}
                  />
                )}
              </motion.div>
            </AppShell>
          </motion.div>
        )}

        {route.view === 'qr' && (
          <motion.div
            key={`view-qr-${route.equipmentId}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <QrScanView equipmentId={route.equipmentId} />
          </motion.div>
        )}
      </AnimatePresence>

      <InfoModal />
      <ToastViewport />
    </>
  );
};

export default App;
