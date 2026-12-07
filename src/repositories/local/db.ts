import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  ActiveWorkoutDraft,
  ActivityRecord,
  AppNotification,
  FitnessGoal,
  NutritionEntry,
  ProgramEnrollment,
  ScheduleEvent,
  UserProfile,
  WellnessEntry,
  WorkoutSessionLog,
  WorkoutTemplate,
} from '../../types/domain';

export const KINETA_DB_NAME = 'kineta-fitness-db';
export const KINETA_DB_VERSION = 1;

export interface KinetaDBSchema extends DBSchema {
  meta: {
    key: string;
    value: { key: string; value: string };
  };
  profile: {
    key: string;
    value: UserProfile;
  };
  customWorkouts: {
    key: string;
    value: WorkoutTemplate;
  };
  sessionLogs: {
    key: string;
    value: WorkoutSessionLog;
  };
  activeDraft: {
    key: string;
    value: ActiveWorkoutDraft;
  };
  enrollments: {
    key: string;
    value: ProgramEnrollment;
  };
  activities: {
    key: string;
    value: ActivityRecord;
  };
  goals: {
    key: string;
    value: FitnessGoal;
  };
  scheduleEvents: {
    key: string;
    value: ScheduleEvent;
  };
  nutritionEntries: {
    key: string;
    value: NutritionEntry;
  };
  wellnessEntries: {
    key: string;
    value: WellnessEntry;
  };
  notifications: {
    key: string;
    value: AppNotification;
  };
  favorites: {
    key: string;
    value: { id: string };
  };
}

const STORE_NAMES = [
  'meta',
  'profile',
  'customWorkouts',
  'sessionLogs',
  'activeDraft',
  'enrollments',
  'activities',
  'goals',
  'scheduleEvents',
  'nutritionEntries',
  'wellnessEntries',
  'notifications',
  'favorites',
] as const;

type StoreName = (typeof STORE_NAMES)[number];

let dbPromise: Promise<IDBPDatabase<KinetaDBSchema>> | null = null;
const memoryFallback = new Map<string, Map<string, unknown>>();

export function isIndexedDBAvailable(): boolean {
  return typeof indexedDB !== 'undefined';
}

export async function getKinetaDB(): Promise<IDBPDatabase<KinetaDBSchema> | null> {
  if (!isIndexedDBAvailable()) {
    return null;
  }

  if (!dbPromise) {
    dbPromise = openDB<KinetaDBSchema>(KINETA_DB_NAME, KINETA_DB_VERSION, {
      upgrade(db) {
        for (const store of STORE_NAMES) {
          if (!db.objectStoreNames.contains(store)) {
            const keyPath = store === 'meta' ? 'key' : 'id';
            db.createObjectStore(store, { keyPath });
          }
        }
      },
    }).catch((err) => {
      console.error('IndexedDB failed to open, using in-memory fallback:', err);
      dbPromise = null;
      throw err;
    });
  }

  try {
    return await dbPromise;
  } catch {
    return null;
  }
}

function getFallbackStore(storeName: string): Map<string, unknown> {
  let map = memoryFallback.get(storeName);
  if (!map) {
    map = new Map<string, unknown>();
    memoryFallback.set(storeName, map);
  }
  return map;
}

export async function idbGetAll<K extends keyof KinetaDBSchema>(
  storeName: K,
): Promise<Array<KinetaDBSchema[K]['value']>> {
  const db = await getKinetaDB();
  if (!db) {
    return Array.from(getFallbackStore(String(storeName)).values()) as Array<
      KinetaDBSchema[K]['value']
    >;
  }
  return db.getAll(storeName as never) as Promise<Array<KinetaDBSchema[K]['value']>>;
}

export async function idbGet<K extends keyof KinetaDBSchema>(
  storeName: K,
  key: string,
): Promise<KinetaDBSchema[K]['value'] | undefined> {
  const db = await getKinetaDB();
  if (!db) {
    return getFallbackStore(String(storeName)).get(key) as
      | KinetaDBSchema[K]['value']
      | undefined;
  }
  return db.get(storeName as never, key as never) as Promise<
    KinetaDBSchema[K]['value'] | undefined
  >;
}

export async function idbPut<K extends keyof KinetaDBSchema>(
  storeName: K,
  value: KinetaDBSchema[K]['value'],
): Promise<void> {
  const db = await getKinetaDB();
  if (!db) {
    const keyField = storeName === 'meta' ? 'key' : 'id';
    const recordKey = String((value as Record<string, unknown>)[keyField]);
    getFallbackStore(String(storeName)).set(recordKey, value);
    return;
  }
  await db.put(storeName as never, value as never);
}

export async function idbDelete<K extends keyof KinetaDBSchema>(
  storeName: K,
  key: string,
): Promise<void> {
  const db = await getKinetaDB();
  if (!db) {
    getFallbackStore(String(storeName)).delete(key);
    return;
  }
  await db.delete(storeName as never, key as never);
}

export async function idbClearAll(): Promise<void> {
  const stores: Array<keyof KinetaDBSchema> = [
    'meta',
    'profile',
    'customWorkouts',
    'sessionLogs',
    'activeDraft',
    'enrollments',
    'activities',
    'goals',
    'scheduleEvents',
    'nutritionEntries',
    'wellnessEntries',
    'notifications',
    'favorites',
  ];

  const db = await getKinetaDB();
  if (!db) {
    for (const s of stores) {
      getFallbackStore(String(s)).clear();
    }
    return;
  }

  for (const s of stores) {
    await db.clear(s as never);
  }
}
