"use client";

import { useState, useEffect } from 'react';

export const usePWA = () => {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const checkStandalone = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches;
      const standaloneIOS = 'standalone' in window.navigator && (window.navigator as any).standalone;
      setIsStandalone(standalone || standaloneIOS);
    };

    checkStandalone();
    window.addEventListener('resize', checkStandalone);

    return () => {
      window.removeEventListener('resize', checkStandalone);
    };
  }, []);

  useEffect(() => {
    // Check if app is already installed
    const checkInstalled = () => {
      const isInstalled = localStorage.getItem('pwa-installed') === 'true';
      setIsInstalled(isInstalled);
    };

    checkInstalled();
  }, []);

  useEffect(() => {
    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for custom trigger event
    const handleTriggerInstall = () => {
      if (deferredPrompt && deferredPrompt.prompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choiceResult: any) => {
          if (choiceResult.outcome === 'accepted') {
            console.log('User accepted the install prompt');
            markAsInstalled();
          }
          setDeferredPrompt(null);
        });
      }
    };

    window.addEventListener('triggerInstallPrompt', handleTriggerInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('triggerInstallPrompt', handleTriggerInstall);
    };
  }, [deferredPrompt]);

  const markAsInstalled = () => {
    localStorage.setItem('pwa-installed', 'true');
    setIsInstalled(true);
  };

  const triggerInstall = () => {
    if (deferredPrompt && deferredPrompt.prompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('User accepted the install prompt');
          markAsInstalled();
        }
        setDeferredPrompt(null);
      });
    } else {
      // Fallback for browsers that don't support beforeinstallprompt
      alert('لتثبيت التطبيق، استخدم زر "Add to Home Screen" في قائمة المتصفح أو شاركة');
    }
  };

  return {
    isStandalone,
    isInstalled,
    markAsInstalled,
    triggerInstall,
    deferredPrompt
  };
};