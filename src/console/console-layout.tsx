import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { menu, managementPage } from './menu';
import { HeaderActions } from '@/components/layouts/header';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';

function Icon({ name }: { name: string }) {
  return <svg aria-hidden="true" className="console-icon"><use href={`/console-icons.svg#${name}`} /></svg>;
}

type NavProps = { path: string; labels: Record<string, string> };

function MenuItem({ page, path, labels }: { page: (typeof menu)[number]['pages'][number]; path: string; labels: Record<string, string> }) {
  const isActive = page.path === path;
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton asChild isActive={isActive}>
        <Link to={page.path} aria-current={isActive ? 'page' : undefined}>{labels[page.key]}</Link>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

function MenuGroup({ group, path, labels }: { group: (typeof menu)[number]; path: string; labels: Record<string, string> }) {
  const storageKey = `console.group.${group.key}`;
  const [open, setOpen] = useState(() => window.localStorage.getItem(storageKey) !== 'closed');
  return (
    <Collapsible
      asChild
      open={open}
      onOpenChange={value => {
        setOpen(value);
        window.localStorage.setItem(storageKey, value ? 'open' : 'closed');
      }}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={labels[group.key]}>
            <Icon name={group.key} />
            <span>{labels[group.key]}</span>
            <ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub>
            {group.pages.map(page => (
              <MenuItem key={page.key} page={page} path={path} labels={labels} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

function ConsoleShell({ path, labels, children }: NavProps & { children: ReactNode }) {
  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();
  const page = managementPage(path);
  const group = menu.find(item => item.pages.some(child => child.key === page?.key));
  // On mobile the trigger toggles the drawer, so label it by openMobile.
  const toggleLabel = isMobile
    ? (openMobile ? labels.closeMenu : labels.openMenu)
    : (state === 'collapsed' ? labels.expand : labels.collapse);

  // The mobile drawer is a Sheet, so close it after navigating.
  useEffect(() => {
    if (isMobile) setOpenMobile(false);
  }, [path, isMobile, setOpenMobile]);

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <Link
            to="/dashboard"
            className="console-brand group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          >
            <img src="/favicon.svg" alt="" width="28" height="28" />
            <span className="group-data-[collapsible=icon]:hidden">{labels.appName}</span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{labels.console}</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive={!page} tooltip={labels.home}>
                  <Link to="/dashboard" aria-current={!page ? 'page' : undefined}>
                    <Icon name="home" />
                    <span>{labels.home}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {menu.map(groupItem => (
                <MenuGroup key={groupItem.key} group={groupItem} path={path} labels={labels} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="console-header">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger aria-label={toggleLabel} title={toggleLabel} />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild><Link to="/dashboard">{labels.console}</Link></BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{group ? labels[group.key] : labels.home}</BreadcrumbPage>
                </BreadcrumbItem>
                {page && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{labels[page.key]}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <HeaderActions />
        </header>
        <div className="console-body">{children}</div>
      </SidebarInset>
    </>
  );
}

export function ConsoleLayout({ path, labels, children }: NavProps & { children: ReactNode }) {
  const [open, setOpen] = useState(() => !document.cookie.includes('sidebar_state=false'));
  return (
    <SidebarProvider className="console-sidebar" open={open} onOpenChange={setOpen}>
      <ConsoleShell path={path} labels={labels}>{children}</ConsoleShell>
    </SidebarProvider>
  );
}
