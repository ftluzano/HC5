import { ClerkProvider } from '@clerk/react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim();

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('/service-worker.js')
    .catch((error: unknown) => console.error('Offline scanner service worker could not be registered:', error));
}

const root = createRoot(document.getElementById('root')!);
const isOfflineScanner = new URLSearchParams(window.location.search).get('offline-scan') === '1';

if (isOfflineScanner) {
  void import('./components/OfflineAppointmentScanner')
    .then(({ OfflineAppointmentScanner }) => root.render(<OfflineAppointmentScanner />))
    .catch((error: unknown) => {
      console.error('Offline appointment scanner could not be loaded:', error);
      root.render(<main className="p-6 text-center text-sm text-rose-800">The scanner could not be loaded. Reconnect to the internet, open the scanner once, and try again.</main>);
    });
} else {
  root.render(
  publishableKey ? (
    <ClerkProvider
      publishableKey={publishableKey}
      afterSignOutUrl="/"
      localization={{ signIn: { start: { title: 'Sign in to Health Center' } } }}
    >
      <App />
    </ClerkProvider>
  ) : (
    <main className="flex min-h-dvh items-center justify-center bg-[#eef2ee] px-6 text-center">
      <p className="max-w-md text-sm font-bold text-[#173a37]">
        Clerk is not configured. Set VITE_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY.
      </p>
    </main>
  ),
  );
}
