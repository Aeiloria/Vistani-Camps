/**
 * Phase 0 Security TDD Specification for Vistani Camp Compendium Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads are rejected under firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; emailVerified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Read',
    operation: 'get',
    path: '/users/userA/dossierNotes/note-1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-Tenant Read',
    operation: 'get',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userB', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Tenant List Scraping',
    operation: 'list',
    path: '/users/userA/dossierNotes',
    auth: { uid: 'userB', emailVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    operation: 'create',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: false },
    payload: {
      ownerId: 'userA',
      title: 'Test',
      category: 'tasque',
      subjectTag: 'Kaldresh',
      chapterRef: 'Ch. III',
      body: 'Note',
      pinned: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Identity Spoofing on Create',
    operation: 'create',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userB',
      title: 'Spoofed',
      category: 'tasque',
      subjectTag: 'Kaldresh',
      chapterRef: 'Ch. III',
      body: 'Spoofed owner',
      pinned: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Create',
    operation: 'create',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      title: 'Ghost',
      category: 'tribe',
      subjectTag: 'Zarovan',
      chapterRef: 'Ch. III',
      body: 'Body',
      pinned: false,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Shadow Field Injection on Update',
    operation: 'update',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      title: 'Updated',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Immutable Owner Mutation',
    operation: 'update',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userB',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Client Timestamp Forgery',
    operation: 'create',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      title: 'Forged Time',
      category: 'curses',
      subjectTag: 'Evil Eye',
      chapterRef: 'Ch. V',
      body: 'Backdated',
      pinned: false,
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Oversized Body Denial-of-Wallet',
    operation: 'create',
    path: '/users/userA/dossierNotes/note-1',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      title: 'Huge',
      category: 'general',
      subjectTag: 'All',
      chapterRef: 'Ch. I',
      body: 'X'.repeat(9500),
      pinned: false,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Invalid Tribe ID Path Poisoning',
    operation: 'create',
    path: '/users/userA/campRecords/invalid_tribe_name',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      tribeId: 'invalid_tribe_name',
      signal: 'green',
      spottedTells: [],
      notes: '',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unbounded Array & Non-String Element Poisoning',
    operation: 'create',
    path: '/users/userA/campRecords/kamii',
    auth: { uid: 'userA', emailVerified: true },
    payload: {
      ownerId: 'userA',
      tribeId: 'kamii',
      signal: 'yellow',
      spottedTells: [123, 456, 789],
      notes: 'Poisoned list',
    },
    expected: 'PERMISSION_DENIED',
  },
];
