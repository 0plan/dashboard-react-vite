import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { menu, managementPage } from './menu';

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" className="console-icon"><use href={`/console-icons.svg#${name}`} /></svg>;
}

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';

type NavProps = { path: string; labels: Record<string, string> };

function MenuItem({ page, path, labels }: { page: (typeof menu)[number]['pages'][number]; path: string; labels: Record<string, string> }) {
  const isActive = page.path === path;
  return (
    <SidebarMenuItem key={page.key}>
      <SidebarMenuButton asChild isActive={isActive} size="sm">
        <Link
          to={page.path}
          aria-current={isActive ? 'page' : undefined}
          className="flex items-center gap-2 w-full rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
        >
          <Icon name={page.key} />
          <span>{labels[page.key]}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function MenuGroup({ group, path, labels }: { group: (typeof menu)[number]; path: string; labels: Record<string, string> }) {
  const isOpen = localStorage.getItem(`console.group.${group.key}`) !== 'closed';
  return (
    <details key={group.key} className="console-menu-group" open={isOpen}>
      <summary className="console-menu-group-header" onClick={event => {
        event.preventDefault();
        const next = !isOpen;
        localStorage.setItem(`console.group.${group.key}`, next ? 'open' : 'closed');
      }}>
        <Icon name={group.key} />
        <span>{labels[group.key]}</span>
      </summary>
      <SidebarMenu className="console-menu-list">
        {group.pages.map(page => (
          <MenuItem key={page.key} page={page} path={path} labels={labels} />
        ))}
      </SidebarMenu>
    </details>
  );
}

export function ConsoleLayout({ path, labels, children }: NavProps & { children: ReactNode }) {
  const page = managementPage(path);
  const group = menu.find(item => item.pages.some(child => child.key === page?.key));
  const { state, toggleSidebar } = useSidebar();

  return (
    <SidebarProvider defaultOpen>
      <div className="console-layout">
        <aside className="console-rail">
          <SidebarRail aria-label={state === 'collapsed' ? labels.expand : labels.collapse} onClick={toggleSidebar} />
          <Sidebar>
            <SidebarTrigger asChild>
              <button
                className="h-8 w-8"
                onClick={toggleSidebar}
                aria-label={state === 'collapsed' ? labels.expand : labels.collapse}
              >
                <span className="sr-only">{state === 'collapsed' ? labels.expand : labels.collapse}</span>
              </button>
            </SidebarTrigger>
            <SidebarContent className="space-y-1 p-1">
              <SidebarGroup>
                <SidebarGroupLabel>
                  <Icon name="home" />
                  <span>{labels.home}</span>
                </SidebarGroupLabel>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={!page} size="sm">
                      <Link
                        to="/dashboard"
                        aria-current={!page ? 'page' : undefined}
                        className="flex items-center gap-2 w-full rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
                      >
                        <Icon name="home" />
                        <span>{labels.home}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarSeparator />
                  {menu.map(groupItem => (
                    <MenuGroup key={groupItem.key} group={groupItem} path={path} labels={labels} />
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
        </aside>
        <main className="console-body">
          <div className="console-trail">
            <button type="button" aria-label={labels.openMenu} className="console-mobile-toggle">
              <Icon name="menu" />
            </button>
            <span>{labels.console}</span>
            <span aria-hidden="true">/</span>
            <strong>{group ? labels[group.key] : labels.home}</strong>
          </div>
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
