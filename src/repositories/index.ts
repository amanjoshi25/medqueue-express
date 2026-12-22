import {
  createFirebaseRepositoryBundle,
  readFirebaseEnvConfig,
} from './firebaseOrderRepository';
import { createLocalDemoRepositoryBundle } from './localOrderRepository';
import type { IRepositoryBundle } from './types';

let singletonBundle: IRepositoryBundle | null = null;

/**
 * Returns the active repository bundle:
 * - If `NEXT_PUBLIC_FIREBASE_API_KEY` is present in env -> `FirebaseRepository`
 * - Otherwise -> `LocalDemoRepository` (localStorage + BroadcastChannel live sync)
 */
export function getRepositories(): IRepositoryBundle {
  if (singletonBundle) return singletonBundle;

  const firebaseEnv = readFirebaseEnvConfig();
  singletonBundle = firebaseEnv
    ? createFirebaseRepositoryBundle(firebaseEnv)
    : createLocalDemoRepositoryBundle();

  return singletonBundle;
}

export function isFirebaseConfigured(): boolean {
  return Boolean(readFirebaseEnvConfig());
}

export type {
  IInventoryRepository,
  IOrderRepository,
  IRepositoryBundle,
  IStoreConfigRepository,
  Unsubscribe,
} from './types';
