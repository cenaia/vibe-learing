/**
 * Export/Import helpers
 * Filename pattern: vibe coding-YYYYMMDD-HHmm.json
 */

import { ExportData, ExportOptions, ImportOptions, Settings } from '../types/schema';
import { db } from './storage';

/**
 * Format export filename with local time
 */
export function formatExportFileName(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return `vibe coding-${year}${month}${day}-${hours}${minutes}.json`;
}

/**
 * Export data to JSON
 */
export async function exportData(options: ExportOptions, settings: Settings): Promise<string> {
  const exportData: ExportData = {
    v: 1,
    exportedAt: new Date().toISOString(),
    settings: {},
    sessions: [],
    messages: [],
    attachments: []
  };

  // Include settings based on scope
  if (options.scope === 'settings' || options.scope === 'everything') {
    exportData.settings = {
      vision: {
        baseURL: settings.vision.baseURL,
        apiKey: settings.exportIncludeAPIKeys ? settings.vision.apiKey : '',
        model: settings.vision.model,
        systemPrompt: settings.vision.systemPrompt
      },
      solving: {
        baseURL: settings.solving.baseURL,
        apiKey: settings.exportIncludeAPIKeys ? settings.solving.apiKey : '',
        model: settings.solving.model,
        systemPrompt: settings.solving.systemPrompt
      },
      preferences: settings.preferences,
      exportIncludeAPIKeys: settings.exportIncludeAPIKeys
    };
  }

  // Include conversations based on scope
  if (options.scope === 'conversations' || options.scope === 'everything') {
    exportData.sessions = await db.sessions.toArray();
    exportData.messages = await db.messages.toArray();
    exportData.attachments = await db.attachments.toArray();
  }

  return JSON.stringify(exportData, null, 2);
}

/**
 * Download exported data as JSON file
 */
export function downloadJSON(data: string, filename: string) {
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import data from JSON
 */
export async function importData(
  jsonString: string,
  options: ImportOptions
): Promise<{ success: boolean; error?: string }> {
  try {
    const data: ExportData = JSON.parse(jsonString);

    // Validate version
    if (data.v !== 1) {
      return { success: false, error: `Unsupported export version: ${data.v}` };
    }

    // Replace mode: clear existing data
    if (options.mode === 'replace') {
      await db.sessions.clear();
      await db.messages.clear();
      await db.attachments.clear();
    }

    // Import sessions, messages, attachments
    if (data.sessions && data.sessions.length > 0) {
      await db.sessions.bulkPut(data.sessions);
    }
    if (data.messages && data.messages.length > 0) {
      await db.messages.bulkPut(data.messages);
    }
    if (data.attachments && data.attachments.length > 0) {
      await db.attachments.bulkPut(data.attachments);
    }

    // Import settings (handled by caller with useSettings store)

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Read file as text
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
