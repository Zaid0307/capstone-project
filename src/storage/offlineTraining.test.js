import { createOfflineQueueStore } from './offlineQueue';
import { createRemoteWorkoutStore } from './remoteWorkoutStore';
import {
  createWorkoutFromPlan,
  finishWorkout,
  isSetDone,
  isWorkoutRunning,
  updateLoggedSet,
} from '../utils/workoutLog';
import { addDay, addEntry } from '../utils/planEditing';
import { createEmptyPlan, createEntry } from '../utils/workoutPlan';

// A training done without a connection (E100): started, logged and finished
// offline, the page reloaded in between, then back online. Nothing may be lost
// and the account may get the training only once, with its last state.

// Stand-in for the Supabase table API that can lose its connection.
function fakeClient() {
  const client = {
    online: true,
    rows: [],
    calls: [],
    from: () => {
      const offline = { data: null, error: { message: 'TypeError: Failed to fetch' } };
      return {
        select: () => ({
          order: () =>
            Promise.resolve(client.online ? { data: client.rows.map(row => ({ data: row.data })), error: null } : offline),
        }),
        insert: row => {
          client.calls.push(['insert', row.id]);
          if (!client.online) return Promise.resolve(offline);
          if (client.rows.some(existing => existing.id === row.id)) {
            return Promise.resolve({ error: { code: '23505', message: 'duplicate key' } });
          }
          client.rows.push(row);
          return Promise.resolve({ error: null });
        },
        update: changes => ({
          eq: (column, id) => {
            client.calls.push(['update', id]);
            if (!client.online) return Promise.resolve(offline);
            client.rows = client.rows.map(row => (row.id === id ? { ...row, ...changes } : row));
            return Promise.resolve({ error: null });
          },
        }),
        delete: () => ({
          eq: (column, id) => {
            client.calls.push(['delete', id]);
            if (!client.online) return Promise.resolve(offline);
            client.rows = client.rows.filter(row => row.id !== id);
            return Promise.resolve({ error: null });
          },
        }),
      };
    },
  };
  return client;
}

function fakeWindow() {
  const listeners = {};
  return {
    addEventListener: (name, callback) => (listeners[name] = callback),
    fire: name => listeners[name]?.(),
  };
}

// A new store over the same browser storage, as after reloading the page.
const openStore = (client, win) =>
  createOfflineQueueStore(createRemoteWorkoutStore(client, 'u1'), {
    name: 'workouts',
    userId: 'u1',
    storage: window.localStorage,
    win,
  });

function benchDay() {
  let plan = { ...createEmptyPlan(), nameOfWorkout: 'Push' };
  const added = addDay(plan, { name: 'A', weekdays: ['monday'] });
  plan = addEntry(added.plan, added.day.id, createEntry({ exerciseId: 'barbell_bench_press' }));
  return { plan, day: plan.days[0] };
}

describe('a training without a connection', () => {
  beforeEach(() => localStorage.clear());

  it('survives a reload offline and reaches the account once, with its last state', async () => {
    const client = fakeClient();
    const win = fakeWindow();
    let store = openStore(client, win);
    await store.list(); // online once: the account copy is kept in the browser

    client.online = false;
    const { plan, day } = benchDay();
    let workout = createWorkoutFromPlan(plan, day, '2026-11-23');
    await store.create(workout);
    const [bench] = workout.exercises;
    workout = updateLoggedSet(workout, bench.id, bench.sets[0].id, { weight: 60, reps: 10 });
    await store.update(workout);

    // Reload in the middle of the training: the running training comes back.
    store = openStore(client, win);
    const [restored] = await store.list();
    expect(restored.id).toBe(workout.id);
    expect(isWorkoutRunning(restored)).toBe(true);
    expect(restored.exercises[0].sets[0]).toMatchObject({ weight: 60, reps: 10 });

    workout = updateLoggedSet(restored, bench.id, bench.sets[1].id, { weight: 60, reps: 9 });
    workout = finishWorkout(workout);
    await store.update(workout);
    expect(store.pendingCount()).toBe(1); // merged into one waiting change
    expect(client.rows).toHaveLength(0);

    client.online = true;
    win.fire('online');
    await store.flush();
    expect(client.rows).toHaveLength(1);
    const saved = client.rows[0].data;
    expect(saved.finishedAt).toEqual(expect.any(String));
    expect(saved.exercises[0].sets.filter(isSetDone)).toHaveLength(2);
    expect(store.pendingCount()).toBe(0);
    expect(await store.list()).toHaveLength(1);
  });

  it('does not create the training twice when the answer to the first try got lost', async () => {
    const client = fakeClient();
    const win = fakeWindow();
    const store = openStore(client, win);
    const { plan, day } = benchDay();
    const workout = createWorkoutFromPlan(plan, day, '2026-11-23');
    // The server already has it (first try arrived, its answer did not).
    client.rows.push({ id: workout.id, data: workout });
    await store.create(workout);
    expect(client.rows).toHaveLength(1);
    expect(client.calls).toEqual([
      ['insert', workout.id],
      ['update', workout.id],
    ]);
  });
});
