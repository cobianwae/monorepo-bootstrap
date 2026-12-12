/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import CalendarPage from './page';

beforeAll(() => {
  // Radix (SegmentedControl) memakai ResizeObserver yang tidak tersedia di jsdom.
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
});

describe('CalendarPatternPage', () => {
  it('merender demo-first: kalender langsung, tanpa panel kontrol dan readout debug', () => {
    render(<CalendarPage />);
    expect(screen.getByText('UX Recipe Scenario')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Calendar & Event Scheduling' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'November 2026' })).toBeTruthy();
    expect(screen.queryByText('View & period')).toBeNull();
    expect(screen.queryByText(/Demo state —/)).toBeNull();
    expect(screen.queryByText(/\(M-006\)/)).toBeNull();
    expect(screen.getByText('No selection yet — select a slot or an event in the calendar.')).toBeTruthy();
  });

  it('hanya ada satu pengatur view: SegmentedControl milik EventCalendar', () => {
    render(<CalendarPage />);
    for (const name of ['Month', 'Week', 'Day', 'Agenda']) {
      expect(screen.getAllByRole('radio', { name })).toHaveLength(1);
    }
    expect(screen.queryByRole('button', { name: 'Demo Today' })).toBeNull();
    // DemoControl halaman hanya untuk Mode dan State.
    expect(screen.getByRole('radio', { name: 'Editable' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Read only' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Ready' })).toBeTruthy();
  });

  it('docs di bawah demo memakai heading section h2 dan spesimen empat view', () => {
    render(<CalendarPage />);
    for (const name of ['Same events, four jobs', 'Try to break it', 'Keyboard & screen readers', 'Drop it in']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    }
    expect(screen.getByText('view="month"')).toBeTruthy();
    expect(screen.getByText('view="agenda"')).toBeTruthy();
  });

  it('State Loading menampilkan skeleton sibuk, lalu Error menampilkan alert yang bisa di-retry', () => {
    const { container } = render(<CalendarPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Loading' }));
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: 'Error' }));
    expect(screen.getByRole('alert').textContent).toContain('Failed to load events');

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('radio', { name: 'Ready' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('heading', { level: 2, name: 'November 2026' })).toBeTruthy();
  });

  it('memilih event menulis status, dan Reset demo memulihkan event yang terhapus', async () => {
    const { container } = render(<CalendarPage />);
    // Sel di-query ulang tiap tahap: React mengganti node grid setelah re-render.
    const cell = () => container.querySelector<HTMLElement>('[data-date="2026-11-21"]') as HTMLElement;
    fireEvent.click(within(cell()).getByRole('button', { name: /Keynote/ }));
    expect(screen.getByText('Selected Keynote')).toBeTruthy();

    const dialog = await screen.findByRole('dialog', { name: /Keynote/ });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(screen.getByText('Deleted Keynote')).toBeTruthy();
    expect(within(cell()).queryByRole('button', { name: /Keynote/ })).toBeNull();

    // Dialog detail modal membuat halaman aria-hidden; tutup dulu sebelum Reset.
    fireEvent.keyDown(dialog, { key: 'Escape', code: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    fireEvent.click(screen.getByRole('button', { name: 'Reset demo' }));
    expect(screen.getByText('No selection yet — select a slot or an event in the calendar.')).toBeTruthy();
    expect(within(cell()).getByRole('button', { name: /Keynote/ })).toBeTruthy();
  });
});
