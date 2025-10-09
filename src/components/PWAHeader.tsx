"use client";

import React from 'react';
import { Smartphone, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePWA } from '@/hooks/usePWA';

const PWAHeader: React.FC = () => {
  const { isStandalone } = usePWA();

  if (isStandalone) return null;

  const handleInstallClick = () => {
    // Dispatch a custom event to trigger the install prompt
    const event = new CustomEvent('triggerInstallPrompt');
    window.dispatchEvent(event);
    
    // Fallback message for manual installation
    setTimeout(() => {
      alert('لتثبيت التطبيق، استخدم زر "Add to Home Screen" في قائمة المتصفح أو شاركة');
    }, 100);
  };

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 mb-6 rounded-lg shadow-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
            <Smartphone className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">تطبيق ويب تقدمي</h3>
            <p className="text-blue-100 text-sm">يمكنك تثبيت هذا التطبيق على جهازك</p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="bg-white text-blue-600 hover:bg-blue-50"
          onClick={handleInstallClick}
        >
          <Download className="h-4 w-4 ml-2" />
          تثبيت التطبيق
        </Button>
      </div>
    </div>
  );
};

export default PWAHeader;