/**
 * IndexedDB storage via Dexie
 * Stores sessions, messages, attachments, and history items
 * v1.4: Added history table for persistent problem-solving sessions
 */

import Dexie, { Table } from 'dexie';
import { Session, Message, Attachment, Settings, HistoryItem } from '../types/schema';

export class VibeLearningDB extends Dexie {
  sessions!: Table<Session, string>;
  messages!: Table<Message, string>;
  attachments!: Table<Attachment, string>;
  settings!: Table<Settings & { id: string }, string>;
  history!: Table<HistoryItem, string>; // v1.4: History items

  constructor() {
    super('vibe-learning-db'); // Fixed name for persistence across deployments

    // Version 1: Original schema
    this.version(1).stores({
      sessions: 'id, createdAt',
      messages: 'id, createdAt',
      attachments: 'id, kind',
      settings: 'id'
    });

    // Version 2: Add history table
    this.version(2).stores({
      sessions: 'id, createdAt',
      messages: 'id, createdAt',
      attachments: 'id, kind',
      settings: 'id',
      history: 'id, createdAt' // indexed by id and createdAt for sorting
    });
  }
}

export const db = new VibeLearningDB();
