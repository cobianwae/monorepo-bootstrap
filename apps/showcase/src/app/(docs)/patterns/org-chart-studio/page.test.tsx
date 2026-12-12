/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type * as UI from '@ds/ui';
import OrgChartStudioPage from './page';

type OrgChartStudioProps = UI.OrgChartStudioProps;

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

// OrgChartStudio di-stub agar state demo bisa dipicu secara deterministik di jsdom
// (kanvas React Flow butuh pengukuran layout yang tidak ada di jsdom).
vi.mock('@ds/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof UI>();
  return {
    ...actual,
    OrgChartStudio: (props: OrgChartStudioProps) => {
      const nodes = Array.isArray(props.data) ? props.data : [];
      return (
        <div
          data-testid="org-studio-stub"
          data-loading={props.loading ? 'true' : 'false'}
          data-highlighted={(props.highlightedIds ?? []).join(',')}
        >
          <p>Stub nodes: {nodes.length}</p>
          <button
            type="button"
            onClick={() =>
              props.onChange?.([
                ...nodes,
                { id: 'stub-new', parentId: 'ceo', title: 'Stub Person', subtitle: 'Engineer', badge: 'Engineering' },
              ])
            }
          >
            Add stub person
          </button>
        </div>
      );
    },
  };
});

describe('OrgChartStudioPatternPage', () => {
  it('merender demo-first: kanvas langsung, tanpa panel Card, heading demo, dan kontrol Minimap halaman', () => {
    render(<OrgChartStudioPage />);
    expect(screen.getByText('UX Recipe Scenario')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Org Chart Studio' })).toBeTruthy();
    expect(screen.getByTestId('org-studio-stub')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Interactive demo' })).toBeNull();
    expect(screen.queryByRole('radio', { name: 'On' })).toBeNull();
    expect(screen.queryByRole('radio', { name: 'Off' })).toBeNull();
    expect(screen.getByText('6 people · 3 levels · 3 departments')).toBeTruthy();
  });

  it('docs di bawah demo memakai heading section h2 tanpa kartu referensi', () => {
    render(<OrgChartStudioPage />);
    for (const name of ['Try it', 'Keyboard & screen readers', 'Drop it in']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeTruthy();
    }
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
    expect(screen.getByText('data / onChange')).toBeTruthy();
    expect(screen.getByText('Select the focused card')).toBeTruthy();
  });

  it('State mengubah demo dan Invalid data hanya tampil saat Invalid', () => {
    render(<OrgChartStudioPage />);
    expect(screen.queryByRole('radio', { name: 'Duplicate ID' })).toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: 'Loading' }));
    expect(screen.getByTestId('org-studio-stub').getAttribute('data-loading')).toBe('true');

    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    expect(screen.getByText('Stub nodes: 0')).toBeTruthy();
    expect(screen.getByText('0 people · 0 levels · 0 departments')).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: 'Invalid' }));
    expect(screen.getByRole('radio', { name: 'Duplicate ID' })).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: 'Cycle' }));
    expect(screen.getByText('Stub nodes: 3')).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: 'External error' }));
    expect(screen.getByRole('alert').textContent).toContain('Could not sync with the server');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('pencarian mengumumkan hasil di footer, dan Reset demo memulihkan seed', () => {
    render(<OrgChartStudioPage />);
    fireEvent.change(screen.getByLabelText('Search'), { target: { value: 'engineer' } });
    expect(screen.getByText(/results\. Ancestor paths open automatically\./)).toBeTruthy();
    expect(screen.getByTestId('org-studio-stub').getAttribute('data-highlighted')).not.toBe('');

    fireEvent.change(screen.getByLabelText('Search'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add stub person' }));
    expect(screen.getByText('Stub nodes: 7')).toBeTruthy();
    expect(screen.getByText('7 people · 3 levels · 3 departments')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Reset demo' }));
    expect(screen.getByText('Stub nodes: 6')).toBeTruthy();
    expect(screen.getByText('6 people · 3 levels · 3 departments')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Populated' }).getAttribute('aria-checked')).toBe('true');
  });
});
