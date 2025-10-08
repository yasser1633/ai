"use client";

import { Toaster as SonnerToaster } from "sonner";

const Toaster = () => {
  return (
    <SonnerToaster
      position="top-center"
      richColors
      expand={false}
      duration={4000}
      dir="rtl"
      style={{
        direction: 'rtl'
      }}
    />
  );
};

export { Toaster };