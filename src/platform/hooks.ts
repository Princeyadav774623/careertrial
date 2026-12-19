'use client';
import { useSyncExternalStore } from 'react';
import { store } from './store';


/** Re-renders when the store changes. Uses an empty DB on the server and during hydration. */
export function useDB() {
  return useSyncExternalStore(store.subscribe, store.snapshot, store.empty);
}

export function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
