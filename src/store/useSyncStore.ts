import { create } from 'zustand';
import { db, type SyncQueueItem, type SyncConflict } from '../lib/db';
import { syncEngine } from '../lib/sync';
import { useAppStore } from './useAppStore';

interface SyncState {
  queue: SyncQueueItem[];
  conflicts: SyncConflict[];
  isSyncing: boolean;
  lastSync: number | null;
  error: string | null;

  loadSyncDashboard: () => Promise<void>;
  runSync: () => Promise<void>;
  resolveConflict: (conflictId: number, resolution: 'keep_local' | 'keep_server' | 'merge', mergedData?: any) => Promise<void>;
}

export const useSyncStore = create<SyncState>((set, get) => {
  // Listen for sync engine events
  if (typeof window !== 'undefined') {
    window.addEventListener('sync-start', () => {
      set({ isSyncing: true, error: null });
      useAppStore.getState().setSyncStatus(true);
    });

    window.addEventListener('sync-end', async (e: any) => {
      const pendingCount = await db.syncQueue.count();
      set({ 
        isSyncing: false, 
        lastSync: Date.now(), 
        queue: await db.syncQueue.toArray() 
      });
      useAppStore.getState().setSyncStatus(false, pendingCount);
    });

    window.addEventListener('sync-conflict', async () => {
      set({ conflicts: await db.syncConflicts.toArray() });
    });

    window.addEventListener('sync-error', (e: any) => {
      set({ isSyncing: false, error: e.detail.error?.message || 'Sync failed' });
      useAppStore.getState().setSyncStatus(false);
    });
  }

  return {
    queue: [],
    conflicts: [],
    isSyncing: false,
    lastSync: null,
    error: null,

    loadSyncDashboard: async () => {
      try {
        const queue = await db.syncQueue.toArray();
        const conflicts = await db.syncConflicts.where('resolved').equals(0).toArray();
        set({ queue, conflicts });
      } catch (err: any) {
        set({ error: err.message });
      }
    },

    runSync: async () => {
      await syncEngine.triggerSync();
      await get().loadSyncDashboard();
    },

    resolveConflict: async (conflictId, resolution, mergedData) => {
      try {
        const conflict = await db.syncConflicts.get(conflictId);
        if (!conflict) throw new Error('Conflict record not found');

        const dbTable = (db as any)[conflict.table];
        if (!dbTable) throw new Error(`Invalid table name: ${conflict.table}`);

        if (resolution === 'keep_local') {
          // Keep local data, write back to outbox to force overwrite server
          await dbTable.update(conflict.localId, { _syncStatus: 'pending' });
          await syncEngine.enqueue(conflict.table, 'update', conflict.localId, conflict.localData);
        } else if (resolution === 'keep_server') {
          // Keep server data, write locally
          await dbTable.put({
            ...conflict.serverData,
            _syncStatus: 'synced',
            _lastModified: Date.now()
          });
        } else if (resolution === 'merge' && mergedData) {
          // Keep merged data
          await dbTable.put({
            ...mergedData,
            _syncStatus: 'pending',
            _lastModified: Date.now()
          });
          await syncEngine.enqueue(conflict.table, 'update', conflict.localId, mergedData);
        }

        // Mark conflict as resolved
        await db.syncConflicts.update(conflictId, { resolved: true });
        
        // Reload dashboard
        await get().loadSyncDashboard();
      } catch (err: any) {
        set({ error: err.message });
        throw err;
      }
    }
  };
});
