import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Header from '@/components/layouts/header';
import Footer from '@/components/layouts/footer';
import '@/style/dashboard.css';

export default function App() {
  const { t } = useTranslation('common');
  const { pathname } = useLocation();
  // The admin console renders its own full shell (sidebar + header); every
  // other page keeps the public site chrome.
  const consoleRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/manage');

  if (consoleRoute) return <Outlet />;

  return (
    <div className="traffic-shell">
      <Header />
      <main className="traffic-width traffic-main">
        <Suspense fallback={<p role="status">{t('loading')}</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
