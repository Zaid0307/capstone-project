import { useCallback, useEffect, useMemo } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { useAuth } from '../../auth/AuthContext';

// Goals and body data (E136/E137): a list of entries { id, updatedAt, … } kept in
// this browser and, with an account, in the table user_entries (migration 0007),
// one row per entry. On sign-in both sides are merged by id, the newer updatedAt
// wins, and what only this device had goes up. Without the table (migration not
// applied yet) everything simply stays on this device.

export const ENTRY_KINDS = ['goal', 'body'];
const TABLE = 'user_entries';
const storageKey = kind => `entries.${kind}`;

// Merges two lists by id: the newer updatedAt wins. Returns the merged list and
// the entries the account still needs.
export function mergeEntries(local = [], remote = []) {
  const byId = new Map(remote.map(entry => [entry.id, entry]));
  const upload = [];
  for (const entry of local) {
    const other = byId.get(entry.id);
    if (!other || (entry.updatedAt ?? '') > (other.updatedAt ?? '')) {
      byId.set(entry.id, entry);
      upload.push(entry);
    }
  }
  return { merged: [...byId.values()], upload };
}

const loadedFor = new Map();
export function resetEntrySync() {
  loadedFor.clear();
}

const warn = error => {
  if (error) console.warn('GetFit!: entries could not be saved in the account.', error);
};

export default function useSyncedEntries(kind) {
  const { client, user } = useAuth();
  const [stored, setStored] = useLocalStorage(storageKey(kind), []);
  const entries = useMemo(() => (Array.isArray(stored) ? stored : []), [stored]);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!client || !userId || loadedFor.get(kind) === userId) return;
    loadedFor.set(kind, userId);
    client
      .from(TABLE)
      .select('data')
      .eq('kind', kind)
      .then(({ data, error }) => {
        if (error) return;
        const { merged, upload } = mergeEntries(entries, (data ?? []).map(row => row.data));
        setStored(merged);
        if (upload.length) {
          client.from(TABLE).upsert(upload.map(entry => ({ user_id: userId, kind, id: entry.id, data: entry }))).then(({ error: saveError } = {}) => warn(saveError));
        }
      });
  }, [client, userId, kind, entries, setStored]);

  // Adds or replaces one entry (by id) and stamps updatedAt.
  const save = useCallback(
    entry => {
      const stamped = { ...entry, updatedAt: new Date().toISOString() };
      setStored(current => [...(Array.isArray(current) ? current : []).filter(item => item.id !== stamped.id), stamped]);
      if (client && userId) {
        client.from(TABLE).upsert({ user_id: userId, kind, id: stamped.id, data: stamped }).then(({ error } = {}) => warn(error));
      }
      return stamped;
    },
    [client, userId, kind, setStored]
  );

  // Saves many entries at once (e.g. an import).
  const saveMany = useCallback(
    list => {
      const now = new Date().toISOString();
      const stamped = list.map(entry => ({ ...entry, updatedAt: now }));
      const ids = new Set(stamped.map(entry => entry.id));
      setStored(current => [...(Array.isArray(current) ? current : []).filter(item => !ids.has(item.id)), ...stamped]);
      if (client && userId && stamped.length) {
        client.from(TABLE).upsert(stamped.map(entry => ({ user_id: userId, kind, id: entry.id, data: entry }))).then(({ error } = {}) => warn(error));
      }
    },
    [client, userId, kind, setStored]
  );

  const remove = useCallback(
    id => {
      setStored(current => (Array.isArray(current) ? current : []).filter(item => item.id !== id));
      if (client && userId) {
        client.from(TABLE).delete().eq('kind', kind).eq('id', id).then(({ error } = {}) => warn(error));
      }
    },
    [client, userId, kind, setStored]
  );

  return { entries, save, saveMany, remove };
}
