import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { menu, managementPage } from './menu';

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" className="console-icon"><use href={`/console-icons.svg#${name}`} /></svg>;
}

type NavProps = { path: string; labels: Record<string, string> };

function MenuItem({ page, path, labels }: { page: (typeof menu)[number]['pages'][number]; path: string; labels: Record<string, string> }) {
  const isActive = page.path === path;
  return (
    <li key={page.key}>
      <Link
        to={page.path}
        aria-current={isActive ? 'page' : undefined}
        className={cn(
          'console-menu-link flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
          isActive ? 'console-menu-link-active' : ''
        )}
      >
        <Icon name={page.key} />
        <span>{labels[page.key]}</span>
      </Link>
    </li>
  );
}

function MenuGroup({ group, path, labels }: { group: (typeof menu)[number]; path: string; labels: Record<string, string> }) {
  const isOpen = localStorage.getItem(`console.group.${group.key}`) !== 'closed';
  return (
    <details key={group.key} className="console-menu-group" open={isOpen}>
      <summary className="console-menu-group-header">
        <Icon name={group.key} />
        <span>{labels[group.key]}</span>
      </summary>
      <ul className="console-menu-list">
        {group.pages.map(page => (
          <MenuItem key={page.key} page={page} path={path} labels={labels} />
        ))}
      </ul>
    </details>
  );
}

function MenuTree({ path, labels }: NavProps) {
  return (
    <nav className="console-tree" aria-label={labels.console}>
      <div className="console-brand">
        <Link to="/dashboard" className="console-home-link flex items-center gap-2">
          <Icon name="home" />
          <span>{labels.home}</span>
        </Link>
      </div>
      {menu.map(group => (
        <MenuGroup key={group.key} group={group} path={path} labels={labels} />
      ))}
    </nav>
  );
}

export function ConsoleLayout({ path, labels, children }: NavProps & { children: ReactNode }) {
  const rail = useRef<HTMLDetailsElement>(null);
  const drawer = useRef<HTMLElement>(null);
  useEffect(() => {
    try {
      if (rail.current) rail.current.open = localStorage.getItem('console.sidebar') !== 'closed';
    } catch { /* Native disclosure still works without storage. */ }
  }, []);
  function setRail(open: boolean) {
    if (rail.current) rail.current.open = open;
    try { localStorage.setItem('console.sidebar', open ? 'open' : 'closed'); } catch { /* Optional preference. */ }
  }
  const page = managementPage(path);
  const group = menu.find(item => item.pages.some(child => child.key === page?.key));
  return (
    <div className="console-layout">
      <aside className="console-rail">
        <details ref={rail} className="rail-toggle" open>
          <summary onClick={event => { event.preventDefault(); setRail(!rail.current?.open); }}>
            <strong aria-hidden="true">{labels.console}</strong>
            <Icon name="panel" />
            <span className="sr-only">{rail.current?.open ? labels.collapse : labels.expand}</span>
          </summary>
          <MenuTree path={page?.path ?? '/dashboard'} labels={labels} />
        </details>
      </aside>
      <div className="console-body">
        <div className="console-trail">
          <button type="button" className="console-mobile-toggle" popoverTarget="console-drawer" aria-label={labels.openMenu}>
            <Icon name="menu" />
          </button>
          <span>{labels.console}</span><span aria-hidden="true">/</span><strong>{group ? labels[group.key] : labels.home}</strong>
        </div>
        {children}
      </div>
      <aside ref={drawer} id="console-drawer" popover="auto" aria-label={labels.console} className="console-drawer"
        onClick={event => { if ((event.target as Element).closest('a')) drawer.current?.hidePopover(); }}>
        <div className="drawer-title"><strong>{labels.console}</strong>
          <button type="button" popoverTarget="console-drawer" popoverTargetAction="hide" aria-label={labels.closeMenu}><Icon name="close" /></button>
        </div>
        <MenuTree path={page?.path ?? '/dashboard'} labels={labels} />
      </aside>
    </div>
  );
}

function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}
