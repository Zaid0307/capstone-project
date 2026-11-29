import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { BiCloudUpload } from 'react-icons/bi';
import { useTranslation } from '../i18n/LanguageContext';
import { colors, fontSizes, space } from '../styles/tokens';
import { floatingGlass } from '../components/ui/glass';

// A small floating hint while changes made without a connection still wait to be sent.
export default function OfflineNotice({ stores }) {
  const { t } = useTranslation();
  const count = () => stores.reduce((sum, store) => sum + (store.pendingCount?.() ?? 0), 0);
  const [pending, setPending] = useState(count);

  useEffect(() => {
    const update = () => setPending(stores.reduce((sum, store) => sum + (store.pendingCount?.() ?? 0), 0));
    const unsubscribers = stores.map(store => store.subscribe?.(update));
    update();
    return () => unsubscribers.forEach(unsubscribe => unsubscribe?.());
  }, [stores]);

  return (
    <Hint role="status" hidden={pending === 0}>
      {pending > 0 && (
        <>
          <BiCloudUpload aria-hidden="true" /> {t('sync.pending')}
        </>
      )}
    </Hint>
  );
}

// Floating glass toast at the top of the screen (V7), out of the way of the
// navigation and of the save-error toast at the bottom.
const Hint = styled.p`
  position: fixed;
  top: calc(${space.md} + env(safe-area-inset-top, 0px));
  right: ${space.lg};
  left: ${space.lg};
  z-index: 6;
  display: flex;
  align-items: center;
  gap: ${space.sm};
  width: fit-content;
  max-width: calc(100% - 2 * ${space.lg});
  margin: 0 auto;
  padding: 10px 16px;
  border-radius: 999px;
  ${floatingGlass}
  color: ${colors.text};
  font-size: ${fontSizes.caption};
  font-weight: 600;
  svg {
    flex-shrink: 0;
    font-size: 1.25rem;
    color: ${colors.link};
  }
  &[hidden] {
    display: none;
  }
`;
