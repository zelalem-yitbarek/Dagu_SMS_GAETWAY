"use client";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "@/components/AuthProvider";

/** App-wide client providers: the login session and toast alerts (one Toaster for every page) */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        // Sit below the navbar, so toasts don't cover the account / log out buttons
        containerStyle={{ top: 80 }}
        toastOptions={{
          duration: 4000,
          className: "!bg-white !text-gray-900 dark:!bg-gray-800 dark:!text-white !text-sm !shadow-lg",
        }}
      />
      {children}
    </AuthProvider>
  );
}
