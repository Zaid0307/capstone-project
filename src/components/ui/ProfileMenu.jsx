import { overlayPanel } from '../../styles/motion';
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import Avatar from './Avatar';
import Presence from './Presence';
import { floatingGlass, glassSurface, pressable, sheen } from './glass';
import { useAuth } from '../../auth/AuthContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import useAvatar from '../../storage/useAvatar';
import useDisplayName from '../../storage/useDisplayName';
import { countPendingChanges } from '../../storage/accountCopies';
import { colors, sizes, space } from '../../styles/tokens';

// Name shown in the menu: the part of the e-mail address before the "@".
export const displayName = email => email?.split('@')[0] ?? null;

// Round profile button at the top right (V7: 44 px, white glass, initial in
// blue or the profile picture). It opens the floating profile menu (V7 18-446):
// avatar, name, "Dein GetFit-Profil", the rows Profil bearbeiten, Darstellung &
// Farben, Trainingseinstellungen, Datenschutz; guests get "Anmelden" first.
// Keyboard: Enter/Space/Arrow down opens, arrows and Home/End move, Escape and
// Tab close; focus returns to the button.
export default function ProfileMenu() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const auth = useAuth();
  const { avatar } = useAvatar();
  const [name] = useDisplayName();
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const user = auth.user;

  const rows = [
    user
      ? { key: 'profile', label: t('profileMenu.editProfile'), run: () => navigate(routes.profile) }
      : { key: 'signIn', label: t('account.navSignIn'), run: () => navigate(routes.account) },
    { key: 'appearance', label: t('profileMenu.appearance'), run: () => navigate(`${routes.settings}#appearance`) },
    { key: 'training', label: t('profileMenu.training'), run: () => navigate(`${routes.settings}#training`) },
    ...(user ? [{ key: 'progress', label: t('progress.title'), run: () => navigate(routes.progress) }] : []),
    { key: 'privacy', label: t('privacy.title'), run: () => navigate(routes.privacy) },
  ];
  const links = [
    { key: 'account', label: t('account.title'), run: () => navigate(routes.account) },
    { key: 'help', label: t('help.title'), run: () => navigate(routes.help) },
  ];
  if (user) {
    links.push({
      key: 'signOut',
      label: t('account.signOut'),
      // With changes that still wait to be sent, the account page asks first.
      run: () => (countPendingChanges(user.id) > 0 ? navigate(routes.account) : auth.signOut().catch(() => navigate(routes.account))),
    });
  }

  const menuItems = () => [...(menuRef.current?.querySelectorAll('[role="menuitem"]') ?? [])];
  const focusItem = index => {
    const list = menuItems();
    list[(index + list.length) % list.length]?.focus();
  };

  useEffect(() => {
    if (!isOpen) return undefined;
    menuRef.current?.querySelector('[role="menuitem"]')?.focus();
    const closeOutside = event => {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [isOpen]);

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  function handleMenuKey(event) {
    const list = menuItems();
    const index = list.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') focusItem(index + 1);
    else if (event.key === 'ArrowUp') focusItem(index - 1);
    else if (event.key === 'Home') focusItem(0);
    else if (event.key === 'End') focusItem(list.length - 1);
    else if (event.key === 'Escape') close();
    else if (event.key === 'Tab') setIsOpen(false);
    else return;
    if (event.key !== 'Tab') event.preventDefault();
  }

  function handleButtonKey(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  const choose = run => () => {
    setIsOpen(false);
    run();
  };

  return (
    <Wrapper>
      <MenuButton
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={t('profileMenu.label')}
        onClick={() => setIsOpen(open => !open)}
        onKeyDown={handleButtonKey}
      >
        <Avatar src={avatar} name={name} email={user?.email} size="42px" variant="plain" />
      </MenuButton>
      <Presence show={isOpen}>
        <Menu id={menuId} ref={menuRef} role="menu" aria-label={t('profileMenu.label')} onKeyDown={handleMenuKey}>
          <Who role="presentation">
            <Avatar src={avatar} name={name} email={user?.email} size="60px" variant="soft" />
            <span>
              <strong>{name ?? displayName(user?.email) ?? t('profileMenu.guest')}</strong>
              <small>{t('profileMenu.yourProfile')}</small>
            </span>
          </Who>
          {rows.map(row => (
            <Row key={row.key} role="menuitem" type="button" tabIndex={-1} onClick={choose(row.run)}>
              {row.label}
            </Row>
          ))}
          <Footer role="presentation">
            {links.map(link => (
              <TextItem key={link.key} role="menuitem" type="button" tabIndex={-1} onClick={choose(link.run)}>
                {link.label}
              </TextItem>
            ))}
          </Footer>
          {user && <Note role="presentation">{t('profileMenu.synced')}</Note>}
        </Menu>
      </Presence>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  position: relative;
`;

const MenuButton = styled.button`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: ${sizes.touchTarget};
  height: ${sizes.touchTarget};
  padding: 0;
  border-radius: 50%;
  ${glassSurface}
  ${sheen()}
  ${pressable}
`;

const Menu = styled.div`
  position: absolute;
  top: calc(100% + ${space.md});
  right: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 13px;
  width: min(319px, calc(100vw - 32px));
  padding: 22px 14px;
  border-radius: 30px;
  transform-origin: top right;
  ${floatingGlass}
  ${overlayPanel}
`;

const Who = styled.p`
  display: flex;
  align-items: center;
  gap: 17px;
  margin-bottom: ${space.sm};
  padding: 0 ${space.sm};
  span {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  strong {
    color: ${colors.text};
    font-size: 1.375rem;
    overflow-wrap: anywhere;
  }
  small {
    color: ${colors.textMuted};
    font-size: 0.75rem;
  }
`;

const Row = styled.button`
  display: flex;
  align-items: center;
  min-height: 58px;
  padding: 0 17px;
  border: 1px solid ${colors.glassBorder};
  border-radius: 18px;
  background-color: ${colors.glassHighlight};
  color: ${colors.text};
  font-size: 0.9375rem;
  font-weight: 700;
  text-align: left;
  &:hover,
  &:focus-visible {
    background-color: ${colors.highlight};
  }
`;

const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.xs} ${space.md};
  padding: 0 ${space.sm};
`;

const TextItem = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.xs};
  border: none;
  background: none;
  color: ${colors.link};
  font-size: 0.875rem;
  font-weight: 600;
  &:hover {
    text-decoration: underline;
  }
`;

const Note = styled.p`
  padding: 0 ${space.sm};
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;
