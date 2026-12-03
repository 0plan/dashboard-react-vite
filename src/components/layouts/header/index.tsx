import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, ChevronDown, LogOut, Moon, Sun, Menu, Grid, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDarkMode } from '@/lib/dark-mode';
import authStore from '@/stores/auth';
import { toggleLanguage } from '@/lib/locales';

export default function Header() {
  const { t } = useTranslation('common');
  const { toggle } = useDarkMode();
  const { isAuth, logout } = authStore();
  const { pathname } = useLocation();
  const pageName = pathname.split('/').pop() ?? 'dashboard';

  return (
    <header className="traffic-header">
      <nav className="traffic-width traffic-bar">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Toggle sidebar" className="hidden sm:flex">
            <Menu className="size-4" />
          </Button>
          <Link className="traffic-brand flex items-center gap-2" to="/">
            <img src="/favicon.svg" alt="" width="28" height="28" />
            <span>{t('appName')}</span>
            <span>{t('workspace')}</span>
          </Link>
          <Button variant="ghost" size="icon" aria-label="App switcher" title="App switcher" onClick={() => void navigateToDashboard()}>
            <Grid className="size-4" />
          </Button>
        </div>
        <div className="flex items-center gap-2 flex-1 justify-center">
          <div className="hidden sm:flex items-center gap-1 text-xs font-medium text-muted-foreground">
            <Link to="/dashboard" className="hover:text-foreground transition-colors">{t('home')}</Link>
            <ChevronDown className="size-3 mr-1" />
            <span>{pageName === 'dashboard' ? t('home') : pageName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-xs text-muted-foreground">{t('sidebar')}</span>
            <button
              role="switch"
              aria-checked="true"
              className="relative inline-flex w-9 h-5 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary"
              aria-label={t('expand')}
            >
              <span
                className="block pointer-events-none transition-transform duration-200 translate-x-4"
                style={{ width: '1.5rem', height: '1.5rem', borderRadius: '9999px', background: 'currentColor' }}
              />
            </button>
          </div>
          <Button variant="ghost" size="icon" onClick={toggle} aria-label={t('theme')} title={t('theme')}>
            <Sun className="hidden dark:block" /><Moon className="dark:hidden" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleLanguage} aria-label={t('language')} title={t('language')}>
            <Globe />
          </Button>
          {isAuth && (
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                <User className="size-5 text-muted-foreground" />
              </div>
              <span className="hidden sm:block text-sm font-medium">{t('admin')}</span>
              <Button variant="ghost" size="icon" onClick={logout} aria-label={t('signOut')} title={t('signOut')}>
                <LogOut className="size-4" />
              </Button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

function navigateToDashboard() {
  window.location.href = '/dashboard';
}
