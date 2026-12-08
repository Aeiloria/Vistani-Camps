import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { SignalLevel, TribeId } from '../types/vistani';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User | null> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export type DossierCategory =
  | 'tasque'
  | 'tribe'
  | 'daily-life'
  | 'customs'
  | 'curses'
  | 'general';

export interface DossierNoteRecord {
  id: string;
  ownerId: string;
  title: string;
  category: DossierCategory;
  subjectTag: string;
  chapterRef: string;
  body: string;
  pinned: boolean;
  updatedAtMs: number;
}

export const DOSSIER_LIMITS = {
  titleMax: 140,
  subjectTagMax: 60,
  chapterRefMax: 100,
  bodyMax: 8000,
  campNotesMax: 4000,
  spottedTellsMax: 12,
  tellIdMax: 64,
} as const;

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 96);
  return SAFE_ID_REGEX.test(cleaned) ? cleaned : `note-${Date.now()}`;
}

function clampString(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export async function listUserDossiers(userId: string): Promise<DossierNoteRecord[]> {
  if (!userId) return [];
  const path = `users/${userId}/dossierNotes`;
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', userId),
      orderBy('updatedAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const ts = data.updatedAt as Timestamp | undefined;
      return {
        id: d.id,
        ownerId: String(data.ownerId ?? userId),
        title: String(data.title ?? ''),
        category: (data.category as DossierCategory) ?? 'general',
        subjectTag: String(data.subjectTag ?? ''),
        chapterRef: String(data.chapterRef ?? ''),
        body: String(data.body ?? ''),
        pinned: Boolean(data.pinned),
        updatedAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createUserDossier(
  userId: string,
  input: {
    id?: string;
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
    pinned?: boolean;
  },
): Promise<DossierNoteRecord> {
  const noteId = sanitizeId(input.id ?? `dossier-${Date.now()}-${Math.floor(Math.random() * 1000)}`);
  const path = `users/${userId}/dossierNotes/${noteId}`;
  const title = clampString(input.title, DOSSIER_LIMITS.titleMax) || 'Untitled Field Note';
  const subjectTag = clampString(input.subjectTag, DOSSIER_LIMITS.subjectTagMax);
  const chapterRef = clampString(input.chapterRef, DOSSIER_LIMITS.chapterRefMax);
  const body = clampString(input.body, DOSSIER_LIMITS.bodyMax) || '—';
  const pinned = Boolean(input.pinned);

  try {
    await setDoc(doc(db, `users/${userId}/dossierNotes`, noteId), {
      ownerId: userId,
      title,
      category: input.category,
      subjectTag,
      chapterRef,
      body,
      pinned,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: noteId,
      ownerId: userId,
      title,
      category: input.category,
      subjectTag,
      chapterRef,
      body,
      pinned,
      updatedAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserDossier(
  userId: string,
  noteId: string,
  updates: {
    title: string;
    category: DossierCategory;
    subjectTag: string;
    chapterRef: string;
    body: string;
    pinned: boolean;
  },
): Promise<void> {
  const safeNoteId = sanitizeId(noteId);
  const path = `users/${userId}/dossierNotes/${safeNoteId}`;
  try {
    await updateDoc(doc(db, `users/${userId}/dossierNotes`, safeNoteId), {
      title: clampString(updates.title, DOSSIER_LIMITS.titleMax) || 'Untitled Field Note',
      category: updates.category,
      subjectTag: clampString(updates.subjectTag, DOSSIER_LIMITS.subjectTagMax),
      chapterRef: clampString(updates.chapterRef, DOSSIER_LIMITS.chapterRefMax),
      body: clampString(updates.body, DOSSIER_LIMITS.bodyMax) || '—',
      pinned: Boolean(updates.pinned),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleUserDossierPin(
  userId: string,
  noteId: string,
  pinned: boolean,
): Promise<void> {
  const safeNoteId = sanitizeId(noteId);
  const path = `users/${userId}/dossierNotes/${safeNoteId}`;
  try {
    await updateDoc(doc(db, `users/${userId}/dossierNotes`, safeNoteId), {
      pinned,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteUserDossier(userId: string, noteId: string): Promise<void> {
  const safeNoteId = sanitizeId(noteId);
  const path = `users/${userId}/dossierNotes/${safeNoteId}`;
  try {
    await deleteDoc(doc(db, `users/${userId}/dossierNotes`, safeNoteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface SyncedCampRecord {
  tribeId: TribeId;
  signal: SignalLevel;
  spottedTells: string[];
  notes: string;
}

export async function listUserCampRecords(userId: string): Promise<SyncedCampRecord[]> {
  if (!userId) return [];
  const path = `users/${userId}/campRecords`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', userId), limit(12));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        tribeId: d.id as TribeId,
        signal: (data.signal as SignalLevel) ?? 'yellow',
        spottedTells: Array.isArray(data.spottedTells)
          ? data.spottedTells.filter((x): x is string => typeof x === 'string').slice(0, DOSSIER_LIMITS.spottedTellsMax)
          : [],
        notes: String(data.notes ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserCampRecord(
  userId: string,
  record: SyncedCampRecord,
  existsInCloud: boolean,
): Promise<void> {
  const path = `users/${userId}/campRecords/${record.tribeId}`;
  const cleanTells = record.spottedTells
    .map((t) => clampString(t, DOSSIER_LIMITS.tellIdMax))
    .filter(Boolean)
    .slice(0, DOSSIER_LIMITS.spottedTellsMax);
  const cleanNotes = record.notes.slice(0, DOSSIER_LIMITS.campNotesMax);

  try {
    const ref = doc(db, `users/${userId}/campRecords`, record.tribeId);
    if (existsInCloud) {
      await updateDoc(ref, {
        signal: record.signal,
        spottedTells: cleanTells,
        notes: cleanNotes,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: userId,
        tribeId: record.tribeId,
        signal: record.signal,
        spottedTells: cleanTells,
        notes: cleanNotes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}
