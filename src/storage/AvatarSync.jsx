import { useEffect, useRef } from 'react';
import { useAuth } from '../auth/AuthContext';
import useAvatar from './useAvatar';

const BUCKET = 'avatars';
export const avatarPath = userId => `${userId}/avatar.jpg`;

export function dataUrlToBlob(dataUrl) {
  const [head, body] = dataUrl.split(',');
  const type = /data:([^;]+)/.exec(head)?.[1] ?? 'image/jpeg';
  const bytes = Uint8Array.from(atob(body), char => char.charCodeAt(0));
  return new Blob([bytes], { type });
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Keeps the profile picture in the account (Supabase Storage, bucket "avatars",
// migration 0005) while someone is signed in: on sign-in the picture of the
// account is taken over, or this device's picture is uploaded when the account
// has none; later changes and removals follow. Renders nothing; failures (e.g.
// bucket not set up yet) are only logged, the picture stays on this device.
export default function AvatarSync() {
  const { client, user } = useAuth();
  const { avatar, setAvatar } = useAvatar();
  const userId = user?.id ?? null;
  const synced = useRef(null);
  const local = useRef(avatar);
  useEffect(() => {
    local.current = avatar;
  }, [avatar]);

  useEffect(() => {
    synced.current = null;
    if (!client?.storage || !userId) return undefined;
    let isCurrent = true;
    const storage = client.storage.from(BUCKET);
    (async () => {
      const { data, error } = await storage.download(avatarPath(userId));
      if (!isCurrent) return;
      if (!error && data) {
        const remote = await blobToDataUrl(data);
        if (!isCurrent) return;
        synced.current = { userId, avatar: remote };
        if (remote !== local.current) setAvatar(remote);
        return;
      }
      const mine = local.current;
      if (mine) {
        const upload = await storage.upload(avatarPath(userId), dataUrlToBlob(mine), { upsert: true, contentType: 'image/jpeg' });
        if (upload.error) throw upload.error;
      }
      if (isCurrent) synced.current = { userId, avatar: mine };
    })().catch(error => console.warn('GetFit!: the profile picture could not be synced with the account.', error));
    return () => {
      isCurrent = false;
    };
  }, [client, userId, setAvatar]);

  useEffect(() => {
    const last = synced.current;
    if (!client?.storage || !last || last.userId !== userId || last.avatar === avatar) return;
    synced.current = { userId, avatar };
    const storage = client.storage.from(BUCKET);
    const request = avatar
      ? storage.upload(avatarPath(userId), dataUrlToBlob(avatar), { upsert: true, contentType: 'image/jpeg' })
      : storage.remove([avatarPath(userId)]);
    request
      .then(({ error }) => {
        if (error) throw error;
      })
      .catch(error => console.warn('GetFit!: the profile picture could not be saved in the account.', error));
  }, [client, userId, avatar]);

  return null;
}
