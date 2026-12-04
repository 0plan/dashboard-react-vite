import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import i18n from 'i18next';
import { MemoryRouter } from 'react-router-dom';
import { ConsoleLayout } from './console-layout';

const labels: Record<string, string> = {
  appName: 'App',
  console: 'Admin console',
  home: 'Admin overview',
  members: 'Member management',
  sales: 'Sales management',
  site: 'Site management',
  directory: 'Member directory',
  registrations: 'Registrations',
  orders: 'Orders',
  revenue: 'Sales summary',
  settings: 'Site settings',
  notices: 'Notices',
  collapse: 'Collapse sidebar',
  expand: 'Expand sidebar',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
};

beforeAll(() => {
  i18n.addResourceBundle('en', 'common', {
    mobileSidebarTitle: 'Mobile sidebar',
    mobileSidebarDescription: 'Shows the mobile navigation.',
  }, true, true);
});

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
}

afterEach(() => setViewportWidth(1024));

function renderLayout(path = '/dashboard') {
  return render(
    <MemoryRouter>
      <ConsoleLayout path={path} labels={labels}>
        <h1>Content</h1>
      </ConsoleLayout>
    </MemoryRouter>,
  );
}

describe('ConsoleLayout', () => {
  it('renders outside its own SidebarProvider without crashing', () => {
    expect(() => renderLayout()).not.toThrow();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('renders exactly one sidebar toggle on desktop', () => {
    renderLayout();
    expect(
      screen.getAllByRole('button', { name: /Collapse sidebar|Expand sidebar/ }),
    ).toHaveLength(1);
  });

  it('renders a single breadcrumb and marks the active page', () => {
    renderLayout('/manage/sales/orders');
    expect(screen.getAllByRole('navigation')).toHaveLength(1);
    const activeLink = screen
      .getAllByRole('link', { name: 'Orders' })
      .find(link => link.getAttribute('href') === '/manage/sales/orders');
    expect(activeLink).toHaveAttribute('aria-current', 'page');
  });

  it('labels the sidebar trigger by drawer state on mobile', async () => {
    setViewportWidth(500);
    renderLayout();
    const trigger = await screen.findByRole('button', { name: 'Open menu' });
    fireEvent.click(trigger);
    // The open drawer aria-hides the rest of the page, so assert the attribute directly.
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-label', 'Close menu');
  });

  it('translates the mobile drawer title and description', async () => {
    setViewportWidth(500);
    const { container } = renderLayout();
    fireEvent.click(container.querySelector('[data-sidebar="trigger"]') as HTMLElement);
    const drawer = await screen.findByRole('dialog', { name: 'Mobile sidebar' });
    expect(drawer).toBeInTheDocument();
    expect(screen.getByText('Shows the mobile navigation.')).toBeInTheDocument();
    expect(screen.queryByText('Displays the mobile sidebar.')).not.toBeInTheDocument();
  });
});
