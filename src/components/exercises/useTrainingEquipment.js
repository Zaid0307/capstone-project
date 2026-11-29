import { useCallback, useEffect } from 'react';
import { useLocalStorage } from 'usehooks-ts';
import { useAuth } from '../../auth/AuthContext';
import { EQUIPMENT } from '../../data/equipment';
import { HOME_EQUIPMENT } from '../../utils/workoutPlan';

// The user's training equipment (E93): { place: 'home' | 'gym' | 'custom',
// equipment: [ids] } or null (not chosen). Kept in this browser and, with an
// account, in profiles.training_equipment (migration 0006). The exercise library
// and the exercise selection show matching exercises first; a switch shows all.

export const EQUIPMENT_PLACES = ['home', 'gym', 'custom'];
const STORAGE_KEY = 'trainingEquipment';

export function normalizeTrainingEquipment(value) {
  if (!value || typeof value !== 'object' || !EQUIPMENT_PLACES.includes(value.place)) return null;
  const equipment = Array.isArray(value.equipment) ? value.equipment.filter(item => EQUIPMENT[item]) : [];
  return { place: value.place, equipment: value.place === 'gym' ? [] : [...new Set(equipment)] };
}

// Equipment for filtering: a list, or null when everything is there or nothing was chosen.
export function availableFromSetting(setting) {
  const value = normalizeTrainingEquipment(setting);
  if (!value || value.place === 'gym') return null;
  return value.equipment;
}

// A new place keeps the chosen list; home starts with typical home equipment.
export function withPlace(setting, place) {
  const current = normalizeTrainingEquipment(setting);
  if (place === 'gym') return { place, equipment: [] };
  const equipment = current?.equipment.length ? current.equipment : place === 'home' ? [...HOME_EQUIPMENT] : [];
  return { place, equipment };
}

export function withToggled(setting, item) {
  const current = normalizeTrainingEquipment(setting) ?? { place: 'custom', equipment: [] };
  const equipment = current.equipment.includes(item)
    ? current.equipment.filter(other => other !== item)
    : [...current.equipment, item];
  return { ...current, place: current.place === 'gym' ? 'custom' : current.place, equipment };
}

// Loaded from the account once per user and page visit.
let loadedFor = null;
export function resetTrainingEquipmentSync() {
  loadedFor = null;
}

export default function useTrainingEquipment() {
  const { client, user } = useAuth();
  const [stored, setStored] = useLocalStorage(STORAGE_KEY, null);
  const setting = normalizeTrainingEquipment(stored);
  const userId = user?.id ?? null;

  // On sign-in the account's choice wins; an account without one gets this device's.
  useEffect(() => {
    if (!client || !userId || loadedFor === userId) return;
    loadedFor = userId;
    client
      .from('profiles')
      .select('training_equipment')
      .eq('id', userId)
      .single()
      .then(({ data, error }) => {
        // Without migration 0006 the column is missing: then it stays on this device.
        if (error) return;
        const remote = normalizeTrainingEquipment(data?.training_equipment);
        if (remote) setStored(remote);
        else if (setting) client.from('profiles').update({ training_equipment: setting }).eq('id', userId).then(() => {});
      });
  }, [client, userId, setting, setStored]);

  const update = useCallback(
    next => {
      const value = normalizeTrainingEquipment(next);
      setStored(value);
      if (client && userId) {
        client
          .from('profiles')
          .update({ training_equipment: value })
          .eq('id', userId)
          .then(({ error } = {}) => {
            if (error) console.warn('GetFit!: the equipment could not be saved in the account.', error);
          });
      }
    },
    [client, userId, setStored]
  );

  return [setting, update];
}
