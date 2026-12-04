import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Globe, LogOut, Moon, Sun, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDarkMode } from '@/lib/dark-mode';
import authStore from '@/stores/auth';
import { toggleLanguage } from '@/lib/locales';

export function HeaderActions() {
  const { t } = useTranslation('common');
  const { toggle } = useDarkMode();
  const { isAuth, logout } = authStore();

  return (
    <div className="flex items-center gap-2">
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
  );
}

export default function Header() {
  const { t } = useTranslation('common');
  return (
    <header className="traffic-header">
      <nav className="traffic-width traffic-bar">
        <Link className="traffic-brand" to="/">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          <span>{t('appName')}</span>
          <span>{t('workspace')}</span>
        </Link>
        <HeaderActions />
      </nav>
    </header>
  );
}
