import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { BiErrorCircle } from 'react-icons/bi';
import { colors, fontWeights, navigationOffset, sizes, space } from '../../styles/tokens';
import { floatingGlass } from './glass';
import { useTranslation } from '../../i18n/LanguageContext';
import { describeFailure } from '../../lib/networkError';

// Tracks whether the device has a connection, so the message can change with it.
function useIsOnline() {
  const [isOnline, setIsOnline] = useState(() => navigator.onLine !== false);
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine !== false);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return isOnline;
}

// Floating toast on every page when a plan or a training could not be saved or loaded,
// e.g. because the browser storage is full or the connection is gone. Nothing
// is lost silently; "Try again" repeats the failed action or loads again.
export default function SaveError({ error, onRetry }) {
  const { t } = useTranslation();
  const isOnline = useIsOnline();
  const [isRetrying, setIsRetrying] = useState(false);
  const kind = describeFailure(error, isOnline);

  async function handleRetry() {
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <Banner role="alert">
      <BiErrorCircle aria-hidden="true" />
      <Body>
        <p>
          <strong>{t('saveError.title')}</strong>{' '}
          {kind === 'offline' ? t('saveError.offline') : kind === 'network' ? t('saveError.network') : t('saveError.text')}
        </p>
        {onRetry && (
          <RetryButton type="button" onClick={handleRetry} disabled={isRetrying} aria-busy={isRetrying}>
            {isRetrying ? t('saveError.retrying') : t('saveError.retry')}
          </RetryButton>
        )}
      </Body>
    </Banner>
  );
}

// Floating glass toast above the navigation (V7); a red edge and icon mark
// the error without relying on the text color.
const Banner = styled.div`
  position: fixed;
  right: ${space.lg};
  bottom: calc(${navigationOffset} + ${space.md});
  left: ${space.lg};
  z-index: 6;
  display: flex;
  align-items: flex-start;
  gap: ${space.sm};
  max-width: 440px;
  margin: 0 auto;
  padding: 14px 16px;
  border-left: 4px solid ${colors.error};
  border-radius: 20px;
  ${floatingGlass}
  color: ${colors.text};
  font-size: 0.875rem;
  & > svg {
    flex-shrink: 0;
    margin-top: 0.1rem;
    font-size: 1.25rem;
    color: ${colors.error};
  }
  strong {
    font-weight: ${fontWeights.bold};
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${space.sm};
`;

const RetryButton = styled.button`
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 1px solid ${colors.border};
  border-radius: 999px;
  background-color: ${colors.surface};
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
  &:disabled {
    opacity: 0.6;
  }
`;
