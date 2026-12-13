/** @vitest-environment jsdom */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import * as UI from '@ds/ui';

type FlowEditorProps = UI.FlowEditorProps;
import { beforeAll } from 'vitest';
import FlowEditorPage from './page';

// Halaman memakai matchMedia untuk deteksi layar kecil; jsdom tidak menyediakannya.
beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList;
  }
});

function renderPage() {
  return render(
    <UI.ThemeProvider>
      <FlowEditorPage />
    </UI.ThemeProvider>,
  );
}

// FlowEditor di-stub agar seleksi dan tambah bisa dipicu secara deterministik di jsdom.
vi.mock('@ds/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof UI>();
  return {
    ...actual,
    FlowEditor: (props: FlowEditorProps) => {
      const nodes = props.nodes ?? [];
      const edges = props.edges ?? [];
      return (
        <div>
          <div data-testid="flow-stub-nodes">{JSON.stringify(nodes)}</div>
          <div data-testid="flow-stub-edges">{JSON.stringify(edges)}</div>
          <button
            type="button"
            onClick={() => props.onAddFromPalette?.({ type: 'action', title: 'Kirim email', description: 'Tugas' }, { x: 10, y: 10 })}
          >
            Tambah
          </button>
          <button
            type="button"
            onClick={() => {
              const last = nodes[nodes.length - 1];
              props.onSelectionChange?.({ nodes: last ? [last] : [], edges: [] });
            }}
          >
            Seleksi terakhir
          </button>
          <button
            type="button"
            onClick={() => {
              const n1 = nodes.find((n) => n.id === 'n1');
              props.onSelectionChange?.({ nodes: n1 ? [n1] : [], edges: [] });
            }}
          >
            Seleksi n1
          </button>
          <button
            type="button"
            onClick={() => {
              const e1 = edges.find((e) => e.id === 'e1');
              props.onSelectionChange?.({ nodes: [], edges: e1 ? [e1] : [] });
            }}
          >
            Seleksi e1
          </button>
        </div>
      );
    },
  };
});

describe('FlowEditorPage demo shell (CR-105)', () => {
  it('kanvas demo tidak punya kontrol minimap/snap versi halaman', () => {
    renderPage();
    expect(screen.queryByTestId('flow-minimap-switch')).toBeNull();
    expect(screen.queryByTestId('flow-snap-toggle')).toBeNull();
    expect(screen.queryByText('Flow canvas')).toBeNull();
  });

  it('footer menampilkan ringkasan node/edge dan seleksi', () => {
    renderPage();
    // Inspector (sheet) menyembunyikan konten di luar dialog dari accessibility tree,
    // jadi baca node status langsung dari DOM.
    const status = () => document.querySelector('[role="status"]');
    expect(status()?.textContent).toBe('5 nodes · 4 edges');
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    expect(status()?.textContent).toBe('5 nodes · 4 edges · 1 selected');
  });

  it('State mengubah demo ke Loading/Empty/Error dan menampilkan hint', () => {
    renderPage();
    fireEvent.click(screen.getByRole('radio', { name: 'Loading' }));
    expect(screen.getByRole('status').textContent).toContain('Loading');
    expect(screen.getByTestId('flow-stub-nodes').textContent).toBe('[]');

    fireEvent.click(screen.getByRole('radio', { name: 'Empty' }));
    expect(screen.getByRole('status').textContent).toContain('Empty');

    fireEvent.click(screen.getByRole('radio', { name: 'Error' }));
    expect(screen.getByRole('status').textContent).toContain('Error');
  });

  it('Reset demo memulihkan seed setelah node ditambah', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));
    expect(screen.getByRole('status').textContent).toBe('6 nodes · 4 edges');
    fireEvent.click(screen.getByRole('button', { name: 'Reset demo' }));
    expect(screen.getByRole('status').textContent).toBe('5 nodes · 4 edges');
  });

  it('demo tampil sebelum section Try it', () => {
    renderPage();
    const demo = screen.getByRole('region', { name: 'Interactive demo' });
    const tryIt = screen.getByRole('heading', { name: 'Try it', level: 2 });
    expect(demo.compareDocumentPosition(tryIt) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('FlowEditorPage canvas fixes (CR-107)', () => {
  it('drag tidak membuka inspector; klik tanpa geser tetap membuka', () => {
    renderPage();
    const demo = screen.getByRole('region', { name: 'Interactive demo' });
    fireEvent.pointerDown(demo, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    fireEvent.pointerMove(demo, { clientX: 160, clientY: 140, pointerId: 1 });
    fireEvent.pointerUp(demo, { clientX: 160, clientY: 140, pointerId: 1 });
    expect(screen.queryByTestId('flow-inspector')).toBeNull();

    fireEvent.pointerDown(demo, { button: 0, clientX: 200, clientY: 200, pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    fireEvent.pointerUp(demo, { clientX: 200, clientY: 200, pointerId: 1 });
    expect(screen.getByTestId('flow-inspector')).toBeTruthy();
  });

  it('tambah node men-deselect node lain dan memberi offset posisi', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));
    const nodes = JSON.parse(screen.getByTestId('flow-stub-nodes').textContent ?? '[]') as Array<{
      id: string;
      selected?: boolean;
      position: { x: number; y: number };
    }>;
    const selected = nodes.filter((n) => n.selected);
    expect(selected).toHaveLength(1);
    expect(selected[0].id).toBe(nodes[nodes.length - 1].id);
    const added = nodes.slice(-2);
    expect(added[1].position).toEqual({ x: added[0].position.x + 24, y: added[0].position.y + 24 });
  });
});

describe('FlowEditorPage inspector on-demand (CR-019)', () => {
  it('tambah node tidak membuka sheet, seleksi eksplisit membukanya', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Tambah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi terakhir' }));
    expect(screen.queryByTestId('flow-inspector')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    expect(screen.getByTestId('flow-inspector')).toBeTruthy();
  });

  it('Esc menutup sheet dan membersihkan seleksi', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    const sheet = screen.getByTestId('flow-inspector');
    fireEvent.keyDown(sheet, { key: 'Escape' });
    expect(screen.queryByTestId('flow-inspector')).toBeNull();
  });

  it('edge terpilih: label live ke canvas dan [Hapus edge] menghapus edge', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi e1' }));
    const label = document.getElementById('flow-edge-label') as HTMLInputElement;
    expect(label).not.toBeNull();
    fireEvent.change(label, { target: { value: 'baru' } });
    expect(screen.getByTestId('flow-stub-edges').textContent).toContain('"label":"baru"');
    fireEvent.click(screen.getByRole('button', { name: 'Delete edge' }));
    expect(screen.getByTestId('flow-stub-edges').textContent).not.toContain('"id":"e1"');
    expect(screen.queryByTestId('flow-inspector')).toBeNull();
  });

  it('node: deskripsi dan status live ke canvas, Duplikat menambah salinan', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Seleksi n1' }));
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Catatan' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Warning' }));
    const nodesJson = screen.getByTestId('flow-stub-nodes').textContent ?? '';
    expect(nodesJson).toContain('"description":"Catatan"');
    expect(nodesJson).toContain('"status":"warning"');
    fireEvent.click(screen.getByRole('button', { name: 'Duplicate' }));
    expect(screen.getByTestId('flow-stub-nodes').textContent).toContain('(copy)');
    expect(screen.queryByTestId('flow-inspector')).toBeNull();
  });
});
