import { Platform, Share } from 'react-native';
import type { AccountExportResponse } from './api';

/** Hands the learner their exported data: a download on web, the share sheet on phones. False when they dismiss it. */
export async function saveAccountExport(snapshot: AccountExportResponse): Promise<boolean> {
  const json = JSON.stringify(snapshot, null, 2);

  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `moneta-account-${snapshot.generatedAt.slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    return true;
  }

  const result = await Share.share({ title: 'Moneta account data', message: json });
  return result.action !== Share.dismissedAction;
}
