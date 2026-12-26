import { Platform } from 'react-native';
import { saveAccountExport } from '../src/lib/accountExport';
import type { AccountExportResponse } from '../src/lib/api';

it('downloads the export as a JSON file on web', async () => {
  const originalOS = Platform.OS;
  const scope = globalThis as unknown as Record<string, unknown>;
  const originalDocument = scope.document;
  const link = { href: '', download: '', click: jest.fn() };
  Platform.OS = 'web';
  scope.document = { createElement: () => link };
  const createUrl = jest.spyOn(URL, 'createObjectURL').mockReturnValue('blob:export');
  const revokeUrl = jest.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined);

  try {
    await expect(saveAccountExport({ generatedAt: '2026-12-26T00:00:00.000Z' } as AccountExportResponse)).resolves.toBe(true);
    expect(link).toMatchObject({ href: 'blob:export', download: 'moneta-account-2026-12-26.json' });
    expect(link.click).toHaveBeenCalledTimes(1);
    expect(revokeUrl).toHaveBeenCalledWith('blob:export');
  } finally {
    Platform.OS = originalOS;
    scope.document = originalDocument;
    createUrl.mockRestore();
    revokeUrl.mockRestore();
  }
});
