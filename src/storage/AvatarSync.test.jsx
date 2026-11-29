import { act, render, waitFor } from '@testing-library/react';
import AvatarSync, { avatarPath, blobToDataUrl, dataUrlToBlob } from './AvatarSync';
import { AuthProvider } from '../auth/AuthContext';
import useAvatar from './useAvatar';

const PICTURE = 'data:image/jpeg;base64,/9j/AAAA';
const OTHER = 'data:image/jpeg;base64,/9j/BBBB';

// Supabase stand-in with a Storage bucket held in memory.
function fakeClient(files = {}) {
  const client = {
    files: { ...files },
    calls: [],
    auth: {
      getSession: () => Promise.resolve({ data: { session: { user: { id: 'u1', email: 'a@example.com' } } } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
    storage: {
      from: bucket => ({
        download: async path => {
          client.calls.push(['download', bucket, path]);
          return client.files[path] ? { data: client.files[path], error: null } : { data: null, error: { message: 'Object not found' } };
        },
        upload: async (path, blob) => {
          client.calls.push(['upload', bucket, path]);
          client.files[path] = blob;
          return { error: null };
        },
        remove: async paths => {
          client.calls.push(['remove', bucket, paths]);
          paths.forEach(path => delete client.files[path]);
          return { error: null };
        },
      }),
    },
  };
  return client;
}

// The current avatar state, filled in by Probe on every render.
const control = {};
function Probe({ expose }) {
  expose(useAvatar());
  return null;
}

const renderSync = client =>
  render(
    <AuthProvider client={client}>
      <AvatarSync />
      <Probe expose={value => Object.assign(control, value)} />
    </AuthProvider>
  );

describe('AvatarSync', () => {
  beforeEach(() => window.localStorage.clear());

  it('converts between data URL and file', async () => {
    expect(await blobToDataUrl(dataUrlToBlob(PICTURE))).toBe(PICTURE);
  });

  it('takes over the picture of the account', async () => {
    const client = fakeClient({ [avatarPath('u1')]: dataUrlToBlob(PICTURE) });
    renderSync(client);
    await waitFor(() => expect(control.avatar).toBe(PICTURE));
    expect(client.calls[0]).toEqual(['download', 'avatars', 'u1/avatar.jpg']);
  });

  it('uploads the picture of this device when the account has none, then follows changes', async () => {
    window.localStorage.setItem('avatar', JSON.stringify(PICTURE));
    const client = fakeClient();
    renderSync(client);
    await waitFor(() => expect(client.calls).toContainEqual(['upload', 'avatars', 'u1/avatar.jpg']));

    act(() => control.setAvatar(OTHER));
    await waitFor(() => expect(client.calls.filter(([name]) => name === 'upload')).toHaveLength(2));
    expect(await blobToDataUrl(client.files['u1/avatar.jpg'])).toBe(OTHER);

    act(() => control.remove());
    await waitFor(() => expect(client.calls).toContainEqual(['remove', 'avatars', ['u1/avatar.jpg']]));
  });
});
