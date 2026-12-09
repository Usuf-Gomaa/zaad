import { cleanup, fireEvent, render, screen, waitFor, act } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ModuleStoragePanel } from './ModuleStoragePanel';
import { checkUpdateGuards } from '../../pwa/write-barrier';
import { t } from '../../i18n';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('blocks update activation while a selected module backup is still being read, then releases on cancellation', async () => {
  let finish!: (text: string) => void;
  const reading = new Promise<string>(resolve => { finish = resolve; });
  const file = new File(['fixture'], 'synthetic.json', { type: 'application/json' });
  Object.defineProperty(file, 'text', { value: () => reading });
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  render(<ModuleStoragePanel />);
  fireEvent.change(screen.getByLabelText(t('storage.module.restore'), { exact: true }), { target: { files: [file] } });
  await expect(checkUpdateGuards()).rejects.toThrow('update.failed');
  await act(async () => finish(JSON.stringify({ format: 'zaad-modules', version: 1, exportedAt: '2026-12-09T12:00:00Z', data: { preferences: [], dailySelections: [] } })));
  await waitFor(() => expect(confirm).toHaveBeenCalledTimes(1));
  await expect(checkUpdateGuards()).resolves.toBeUndefined();
});
