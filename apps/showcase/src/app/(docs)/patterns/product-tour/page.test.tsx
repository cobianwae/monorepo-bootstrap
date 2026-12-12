/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, beforeAll, afterEach } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ProductTourPatternPage from './page';

// Perilaku Tour (driver.js, spotlight, keyboard) diuji di packages/ui;
// di sini cukup stub yang memanggil callback selesai/skip halaman.
vi.mock('@ds/ui', async (importOriginal) => {
  const original = await importOriginal<Record<string, unknown>>();
  return {
    ...original,
    Tour: (props: {
      open: boolean;
      onFinish?: (s: { id: string; index: number; result: string }[]) => void;
      onSkip?: (s: { id: string; index: number; result: string }[], at: number) => void;
    }) =>
      props.open ? (
        <div>
          <button
            type="button"
            onClick={() =>
              props.onFinish?.([
                { id: 'buat', index: 0, result: 'seen' },
                { id: 'filter', index: 2, result: 'skipped-missing' },
              ])
            }
          >
            Mock finish tour
          </button>
          <button
            type="button"
            onClick={() => props.onSkip?.([{ id: 'buat', index: 0, result: 'seen' }], 1)}
          >
            Mock skip tour
          </button>
        </div>
      ) : null,
  };
});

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

describe('ProductTourPatternPage', () => {
  it('merender demo-first: mock dashboard, satu trigger Start tour, tanpa anotasi langkah', () => {
    render(<ProductTourPatternPage />);
    expect(screen.getByText('UX Recipe Scenario')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Product Tour' })).toBeTruthy();
    expect(screen.getByText('Example dashboard')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: 'Start tour' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Create Project' })).toBeTruthy();
    expect(screen.queryByText(/\(step \d\)/)).toBeNull();
    expect(screen.queryByText(/S-005\.20/)).toBeNull();
    expect(screen.getByText('No tour results yet — run the tour to see per-step status.')).toBeTruthy();
  });

  it('docs di bawah demo memakai heading section h2', () => {
    render(<ProductTourPatternPage />);
    for (const name of ['Five stops, in order', 'Try to break it', 'Keyboard & screen readers', 'Drop it in']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    }
  });

  it('varian Step 3 missing lewat SegmentedControl menghilangkan target filter', () => {
    render(<ProductTourPatternPage />);
    expect(screen.getByRole('button', { name: 'Filter by status' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Step 3 missing' }));
    expect(screen.queryByRole('button', { name: 'Filter by status' })).toBeNull();
  });

  it('varian Empty menonaktifkan Start tour dan menampilkan Step 0 of 0', () => {
    render(<ProductTourPatternPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    const start = screen.getByTestId('tour-start') as HTMLButtonElement;
    expect(start.disabled).toBe(true);
    expect(screen.getByText('Step 0 of 0')).toBeTruthy();
  });

  it('varian All missing menampilkan alert jumlah target hilang', () => {
    render(<ProductTourPatternPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'All missing' }));
    expect(screen.getByRole('alert').textContent).toContain('All targets missing — 5 of 5');
  });

  it('finish tur menampilkan hasil dan status per langkah di strip hasil panel demo', () => {
    render(<ProductTourPatternPage />);
    fireEvent.click(screen.getByTestId('tour-start'));
    fireEvent.click(screen.getByRole('button', { name: 'Mock finish tour' }));
    expect(screen.getByTestId('tour-confirm').textContent).toContain('Tour finished');
    expect(screen.getByText(/filter #3 — skipped-missing/)).toBeTruthy();
    expect(screen.getByText(/Step 3 skipped: target not found/)).toBeTruthy();
    // Trigger tetap satu setelah tur selesai.
    expect(screen.getAllByRole('button', { name: 'Start tour' })).toHaveLength(1);
  });

  it('Reset demo mengembalikan varian Full tour dan membersihkan hasil', () => {
    render(<ProductTourPatternPage />);
    fireEvent.click(screen.getByRole('radio', { name: 'Step 3 missing' }));
    expect(screen.queryByRole('button', { name: 'Filter by status' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reset demo' }));
    expect(screen.getByRole('button', { name: 'Filter by status' })).toBeTruthy();
    expect(screen.getByText('No tour results yet — run the tour to see per-step status.')).toBeTruthy();
  });

  it('skip tur menampilkan hasil skipped di strip hasil', () => {
    render(<ProductTourPatternPage />);
    fireEvent.click(screen.getByTestId('tour-start'));
    fireEvent.click(screen.getByRole('button', { name: 'Mock skip tour' }));
    expect(screen.getByTestId('tour-confirm').textContent).toContain('Tour skipped at step 2');
  });
});
