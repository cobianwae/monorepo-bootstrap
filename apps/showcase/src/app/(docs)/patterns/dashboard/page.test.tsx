/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import DashboardPatternPage from './page';

const toastMock = vi.fn();

vi.mock('@ds/ui', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  return {
    ...original,
    toast: (...args: unknown[]) => toastMock(...args),
  };
});

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
});

afterEach(() => {
  cleanup();
  toastMock.mockReset();
  vi.useRealTimers();
});

const timeframeGroup = () => screen.getByRole('radiogroup', { name: 'Metric timeframe' });
const activityGroup = () => screen.getByRole('radiogroup', { name: 'Filter activity feed' });

describe('DashboardPatternPage', () => {
  it('merender hierarki heading utuh (h1 -> h2 -> h3) dan data default 30D', () => {
    render(<DashboardPatternPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Executive Dashboard' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Overview' })).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Keep metrics and charts in sync' })
    ).toBeTruthy();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Keyboard & screen readers' })
    ).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Request Volume' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Recent Activity' })).toBeTruthy();

    expect(screen.getByText('$84.2K')).toBeTruthy();
    expect(screen.getByText('4.8M')).toBeTruthy();
    expect(screen.getByText('Days 16–20 (960,000)')).toBeTruthy();

    const table = screen.getByRole('table', { name: 'Request volume (Last 30 days)' });
    expect(within(table).getByText('Days 16–20')).toBeTruthy();
    expect(within(table).getByText('960,000')).toBeTruthy();
  });

  it('mengganti timeframe memperbarui KPI, total volume, Peak, ChartA11yTable, dan status', () => {
    render(<DashboardPatternPage />);

    fireEvent.click(within(timeframeGroup()).getByRole('radio', { name: '1Y' }));

    expect(screen.getByText('$982.4K')).toBeTruthy();
    expect(screen.getByText('58.2M')).toBeTruthy();
    expect(screen.getByText('November (5,650,000)')).toBeTruthy();
    expect(
      screen.getByText('Monthly gateway volume across the last 12 months')
    ).toBeTruthy();

    const table = screen.getByRole('table', { name: 'Request volume (Last 12 months)' });
    expect(within(table).getByText('November')).toBeTruthy();
    expect(within(table).getByText('5,650,000')).toBeTruthy();

    expect(screen.getByRole('status').textContent).toContain('Last 12 months');
    expect(screen.getByRole('status').textContent).toContain('58.2M');

    fireEvent.click(within(timeframeGroup()).getByRole('radio', { name: '7D' }));
    expect(screen.getByText('$21.5K')).toBeTruthy();
    expect(screen.getByText('1.2M')).toBeTruthy();
    expect(screen.getByText('Friday (218,000)')).toBeTruthy();

    // Klik ulang opsi aktif tidak mengosongkan pilihan.
    fireEvent.click(within(timeframeGroup()).getByRole('radio', { name: '7D' }));
    expect(
      within(timeframeGroup()).getByRole('radio', { name: '7D' }).getAttribute('aria-checked')
    ).toBe('true');
  });

  it('filter aktivitas menampilkan Alerts dan EmptyState di Incidents dengan pemulihan', () => {
    render(<DashboardPatternPage />);

    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    fireEvent.click(within(activityGroup()).getByRole('radio', { name: 'Alerts' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('High CPU on Node-03')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Showing 2 alerts.');

    fireEvent.click(within(activityGroup()).getByRole('radio', { name: 'Incidents' }));
    expect(screen.getByText('No active incidents')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Showing 0 incidents.');

    fireEvent.click(screen.getByRole('button', { name: 'Show all activity' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('status').textContent).toBe('Showing all 5 activity events.');
    expect(document.activeElement).toBe(
      within(activityGroup()).getByRole('radio', { name: 'All' })
    );
  });

  it('refresh menyinkronkan skeleton KPI, chart, dan feed, menjaga aria-busy, lalu memulihkan data dan fokus', () => {
    vi.useFakeTimers();
    render(<DashboardPatternPage />);

    const overviewSection = screen.getByRole('heading', { level: 2, name: 'Overview' }).closest('section');
    const refreshButton = screen.getByRole('button', {
      name: 'Refresh dashboard metrics',
    }) as HTMLButtonElement;
    refreshButton.focus();
    fireEvent.click(refreshButton);

    expect(refreshButton.disabled).toBe(true);
    expect(overviewSection?.getAttribute('aria-busy')).toBe('true');
    expect(
      (within(activityGroup()).getByRole('radio', { name: 'Alerts' }) as HTMLButtonElement).disabled
    ).toBe(true);
    expect(screen.getAllByTestId('kpi-skeleton')).toHaveLength(4);
    expect(screen.getByTestId('chart-skeleton')).toBeTruthy();
    expect(screen.getByTestId('activity-skeleton')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Refreshing dashboard metrics.');

    // Simulasi browser yang menjatuhkan fokus ke body ketika tombol menjadi disabled.
    const exportButton = screen.getByRole('button', { name: 'Export' });
    exportButton.focus();
    exportButton.blur();
    expect(document.activeElement).toBe(document.body);

    act(() => {
      vi.advanceTimersByTime(600);
    });

    expect(refreshButton.disabled).toBe(false);
    expect(overviewSection?.getAttribute('aria-busy')).toBe('false');
    expect(screen.queryByTestId('chart-skeleton')).toBeNull();
    expect(screen.queryByTestId('activity-skeleton')).toBeNull();
    expect(screen.getByText('$84.2K')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe(
      'Dashboard metrics updated for Last 30 days.'
    );
    expect(document.activeElement).toBe(refreshButton);
  });

  it('ganti timeframe saat loading membatalkan refresh dan unmount membersihkan timer', () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout');
    const { unmount } = render(<DashboardPatternPage />);

    const refreshButton = screen.getByRole('button', {
      name: 'Refresh dashboard metrics',
    }) as HTMLButtonElement;
    fireEvent.click(refreshButton);
    expect(screen.getByTestId('chart-skeleton')).toBeTruthy();

    fireEvent.click(within(timeframeGroup()).getByRole('radio', { name: '1Y' }));
    expect(screen.queryByTestId('chart-skeleton')).toBeNull();
    expect(refreshButton.disabled).toBe(false);
    expect(screen.getByText('$982.4K')).toBeTruthy();

    // Mulai refresh lagi lalu unmount sebelum timer selesai.
    fireEvent.click(refreshButton);
    const clearCallsBeforeUnmount = clearTimeoutSpy.mock.calls.length;
    unmount();
    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(clearCallsBeforeUnmount);
    clearTimeoutSpy.mockRestore();
  });

  it('export memanggil toast sesuai periode aktif', () => {
    render(<DashboardPatternPage />);

    fireEvent.click(within(timeframeGroup()).getByRole('radio', { name: '90D' }));
    fireEvent.click(screen.getByRole('button', { name: 'Export' }));

    expect(toastMock).toHaveBeenCalledWith({
      variant: 'success',
      title: 'Export started',
      description: 'Preparing CSV snapshot for Last 90 days.',
    });
  });
});
