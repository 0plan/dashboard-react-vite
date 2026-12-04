import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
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
};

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
});
