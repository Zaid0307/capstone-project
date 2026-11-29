import { useCallback } from 'react';
import { useLocalStorage } from 'usehooks-ts';

export const AVATAR_KEY = 'avatar';
// The picture is scaled down to this size (square) and stored as JPEG.
export const AVATAR_SIZE = 192;
export const MAX_AVATAR_FILE = 10 * 1024 * 1024;

// Turns an image file into a small square JPEG (data URL), cut to the centre.
export async function imageFileToAvatar(file, size = AVATAR_SIZE) {
  if (!file?.type?.startsWith('image/')) throw new Error('not-an-image');
  if (file.size > MAX_AVATAR_FILE) throw new Error('too-large');
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('not-an-image'));
      element.src = url;
    });
    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    canvas
      .getContext('2d')
      .drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// The profile picture of this device (a data URL or null). With an account it
// is also kept in the account (AvatarSync).
export default function useAvatar() {
  const [avatar, setAvatar] = useLocalStorage(AVATAR_KEY, null);
  const chooseFile = useCallback(async file => setAvatar(await imageFileToAvatar(file)), [setAvatar]);
  const remove = useCallback(() => setAvatar(null), [setAvatar]);
  return { avatar: typeof avatar === 'string' && avatar.startsWith('data:image/') ? avatar : null, setAvatar, chooseFile, remove };
}
