import { useRef, useState } from 'react';
import styled from 'styled-components';
import Avatar from '../components/ui/Avatar';
import Button from '../components/ui/Button';
import { useAuth } from '../auth/AuthContext';
import { useTranslation } from '../i18n/LanguageContext';
import { colors, fontSizes, space } from '../styles/tokens';
import useAvatar from './useAvatar';

// Choose or remove the profile picture. The file is chosen on this device,
// scaled down and stored here; with an account also in the account.
export default function AvatarSettings() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { avatar, chooseFile, remove } = useAvatar();
  const [error, setError] = useState(null);
  const input = useRef(null);

  async function handleFile(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    setError(null);
    try {
      await chooseFile(file);
    } catch (fileError) {
      setError(t(fileError.message === 'too-large' ? 'avatar.tooLarge' : 'avatar.notAnImage'));
    }
  }

  return (
    <Row>
      <Avatar src={avatar} email={user?.email} size="72px" />
      <Controls>
        <Buttons>
          <Button type="button" $variant="secondary" onClick={() => input.current?.click()}>
            {t(avatar ? 'avatar.change' : 'avatar.choose')}
          </Button>
          {avatar && (
            <Button type="button" $variant="secondary" onClick={remove}>
              {t('avatar.remove')}
            </Button>
          )}
        </Buttons>
        <HiddenInput
          ref={input}
          id="avatarFile"
          type="file"
          accept="image/*"
          aria-label={t('avatar.choose')}
          tabIndex={-1}
          onChange={handleFile}
        />
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Muted>{t(user ? 'avatar.hintAccount' : 'avatar.hint')}</Muted>
      </Controls>
    </Row>
  );
}

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${space.lg};
`;

const Controls = styled.div`
  display: flex;
  flex: 1 1 14rem;
  flex-direction: column;
  gap: ${space.sm};
`;

const Buttons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.sm};
`;

const HiddenInput = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
`;

const ErrorText = styled.p`
  color: ${colors.error};
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
