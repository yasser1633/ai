"use client";

import { useState, useEffect } from 'react';

export const usePWA = () => {
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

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

  const markAsInstalled = () => {
    localStorage.setItem('pwa-installed', 'true');
    setIsInstalled(true);
  };

  return {
    isStandalone,
    isInstalled,
    markAsInstalled,
  };
};