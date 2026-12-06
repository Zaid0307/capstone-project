import { useId, useState } from 'react';
import styled from 'styled-components';
import { BiInfoCircle } from 'react-icons/bi';
import { useTranslation } from '../../i18n/LanguageContext';
import { colors, fontSizes, space } from '../../styles/tokens';
import Collapse from './Collapse';
import PlateButton from './PlateButton';
import AppIcon from './AppIcon';

// Long explanations stay out of sight (V10): a small info plate opens the text
// below it. The text is only in the DOM while it is open.
export default function InfoHint({ children, className }) {
  const { t } = useTranslation();
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <Wrap className={className}>
      <Plate>
        <PlateButton aria-label={t('analysis.info')} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <AppIcon id="action/info" fallback={<BiInfoCircle aria-hidden="true" />} />
        </PlateButton>
      </Plate>
      <Collapse open={open}>
        <Text id={id}>{children}</Text>
      </Collapse>
    </Wrap>
  );
}

const Wrap = styled.div`
  display: grid;
  gap: ${space.sm};
  min-width: 0;
`;

const Plate = styled.div`
  justify-self: end;
`;

const Text = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
