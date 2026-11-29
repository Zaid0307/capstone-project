import { useRef, useState } from 'react';
import styled from 'styled-components';
import PageLayout from '../components/layout/PageLayout';
import Avatar from '../components/ui/Avatar';
import ListRow from '../components/ui/ListRow';
import PageTitle, { PageSubtitle } from '../components/ui/PageTitle';
import { floatingGlass, glassCard } from '../components/ui/glass';
import { useAuth } from '../auth/AuthContext';
import { useTranslation } from '../i18n/LanguageContext';
import { routes } from '../routes';
import useAvatar from '../storage/useAvatar';
import useDisplayName, { MAX_DISPLAY_NAME, cleanDisplayName } from '../storage/useDisplayName';
import { colors, sizes, space } from '../styles/tokens';

// "Dein Profil" (V7 18-642): large profile picture with choose/remove, the
// display name and links to account and settings. Picture and name stay on
// this device and, with an account, are kept in the account as well.
export default function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { avatar, chooseFile, remove } = useAvatar();
  const [name, setName] = useDisplayName();
  const [draft, setDraft] = useState(name ?? '');
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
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

  function saveName(event) {
    event?.preventDefault();
    const next = cleanDisplayName(draft);
    setName(next);
    setDraft(next ?? '');
    setSaved(true);
  }

  return (
    <PageLayout>
      <PageTitle>{t('profile.title')}</PageTitle>
      <PageSubtitle>{t('profile.subtitle')}</PageSubtitle>

      <Picture>
        <BigAvatar>
          <Avatar src={avatar} name={name} email={user?.email} size="138px" />
        </BigAvatar>
        <PictureActions>
          <TextButton type="button" onClick={() => input.current?.click()}>
            {t(avatar ? 'avatar.change' : 'profile.choosePicture')}
          </TextButton>
          {avatar && (
            <TextButton type="button" onClick={remove}>
              {t('avatar.remove')}
            </TextButton>
          )}
        </PictureActions>
        <HiddenInput
          ref={input}
          type="file"
          accept="image/*"
          aria-label={t('profile.choosePicture')}
          tabIndex={-1}
          onChange={handleFile}
        />
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </Picture>

      <NameCard onSubmit={saveName}>
        <label htmlFor="displayName">{t('profile.name')}</label>
        <input
          id="displayName"
          type="text"
          autoComplete="nickname"
          maxLength={MAX_DISPLAY_NAME}
          placeholder={t('profile.namePlaceholder')}
          aria-describedby="displayNameHint"
          value={draft}
          onChange={event => {
            setDraft(event.target.value);
            setSaved(false);
          }}
          onBlur={() => {
            if ((cleanDisplayName(draft) ?? null) !== (name ?? null)) saveName();
          }}
        />
        <Hint id="displayNameHint" role="status">
          {saved ? t('profile.nameSaved') : t(user ? 'profile.nameHintAccount' : 'profile.nameHint')}
        </Hint>
      </NameCard>

      <Links>
        <ListRow
          to={routes.account}
          title={t('account.title')}
          description={user ? t('account.signedInAs', { email: user.email }) : t('profile.accountHint')}
        />
        <ListRow to={routes.settings} title={t('settings.title')} description={t('profile.settingsHint')} />
      </Links>
    </PageLayout>
  );
}

const Picture = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${space.md};
`;

const BigAvatar = styled.div`
  padding: 0;
  border-radius: 50%;
  ${floatingGlass}
`;

const PictureActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${space.sm} ${space.lg};
`;

const TextButton = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.sm};
  border: none;
  background: none;
  color: ${colors.link};
  font-size: 0.9375rem;
  font-weight: 700;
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
  text-align: center;
`;

// The name as an editable row card (V7: "Dein Name / Alex").
const NameCard = styled.form`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px 18px;
  border-radius: 22px;
  ${glassCard}
  label {
    color: ${colors.text};
    font-size: 1rem;
    font-weight: 700;
  }
  input {
    min-height: ${sizes.touchTarget};
    padding: 0 ${space.md};
    border: 1px solid ${colors.border};
    border-radius: 14px;
    background-color: ${colors.surface};
    color: ${colors.text};
  }
`;

const Hint = styled.p`
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;

const Links = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;
