/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import PermissionMatrixPage from './page';

beforeAll(() => {
  // Radix (Checkbox/Tooltip) uses ResizeObserver which is missing in jsdom.
  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
});

function liveText(container: HTMLElement): string {
  return container.querySelector('[aria-live="polite"]')?.textContent ?? '';
}

describe('PermissionMatrixPage', () => {
  it('merender judul, eyebrow UX Recipe Scenario, dan grid 5×8', () => {
    render(<PermissionMatrixPage />);
    expect(screen.getByText('UX Recipe Scenario')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Permission Matrix' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'One toggle, many cells' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Drop it in' })).toBeTruthy();
    const grid = screen.getByRole('grid', { name: 'Role and resource permission matrix' });
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(1 + 5);
    expect(within(grid).getAllByRole('row')).toHaveLength(1 + 8);
  });

  it('toggle kolom Editor memunculkan banner dengan jumlah perubahan', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Toggle Editor column/ }));
    expect(screen.getByText('2 unsaved changes')).toBeTruthy();
  });

  it('sel terkunci Viewer × Delete ditolak dan alasannya diumumkan', () => {
    const { container } = render(<PermissionMatrixPage />);
    const locked = screen.getByRole('checkbox', { name: /Viewer × Delete/ });
    fireEvent.click(locked);
    expect(liveText(container)).toContain('Unchanged. Locked: Locked by policy');
    expect(screen.queryByText(/^\d+ unsaved changes$/)).toBeNull();
  });

  it('skenario Unsaved menampilkan banner tiga perubahan', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Unsaved' }));
    expect(screen.getByText('3 unsaved changes')).toBeTruthy();
  });

  it('skenario Empty menampilkan empty state', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    expect(screen.getByText('No roles or resources yet')).toBeTruthy();
  });

  it('filter role menyaring kolom tanpa menghilangkan perubahan belum disimpan', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Toggle Editor column/ }));
    expect(screen.getByText('2 unsaved changes')).toBeTruthy();

    const search = screen.getByLabelText('Filter roles');
    fireEvent.change(search, { target: { value: 'Viewer' } });

    const grid = screen.getByRole('grid', { name: 'Role and resource permission matrix' });
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(1 + 1);
    expect(screen.getByText('Showing 1 of 5 roles')).toBeTruthy();

    // Clear filter and confirm Editor's unsaved changes are still tracked.
    fireEvent.click(screen.getByRole('button', { name: 'Clear role filter' }));
    expect(screen.getByText('2 unsaved changes')).toBeTruthy();
  });

  it('struktur Module tree merender treegrid, agregat modul, dan collapse menyembunyikan aksi', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Module tree' }));

    const grid = screen.getByRole('treegrid', { name: 'Role and resource permission matrix' });
    expect(within(grid).getAllByRole('row')).toHaveLength(1 + 3 + 12);
    expect(screen.getByRole('heading', { level: 2, name: 'Modules first, actions underneath' })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: /Editor × Articles module, partially selected/ })).toBeTruthy();
    expect(screen.getByRole('checkbox', { name: 'Editor × Articles · Read, on' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse Articles module' }));
    expect(screen.queryByRole('checkbox', { name: 'Editor × Articles · Read, on' })).toBeNull();
    expect(screen.getByRole('checkbox', { name: 'Editor × Users · Read, on' })).toBeTruthy();
  });

  it('menambah custom role dengan clone izin dan menolak duplikat', () => {
    render(<PermissionMatrixPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Add role' }));

    const nameInput = screen.getByLabelText('Role name');
    const cloneSelect = screen.getByLabelText('Copy permissions from');

    // Duplicate validation
    fireEvent.change(nameInput, { target: { value: 'Editor' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create role' }));
    expect(screen.getByRole('alert').textContent).toContain('already exists');

    // Valid custom role cloned from Editor
    fireEvent.change(nameInput, { target: { value: 'Support Lead' } });
    fireEvent.change(cloneSelect, { target: { value: 'editor' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create role' }));

    const grid = screen.getByRole('grid', { name: 'Role and resource permission matrix' });
    expect(within(grid).getAllByRole('columnheader')).toHaveLength(1 + 6);
    expect(screen.getByTestId('pm-notice').textContent).toContain('Added role "Support Lead"');
  });
});
