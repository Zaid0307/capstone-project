import Collapse from '../ui/Collapse';
import { useId, useState } from 'react';
import styled from 'styled-components';
import { MdExpandLess, MdExpandMore, MdOutlineShield } from 'react-icons/md';
import GlassRow from '../ui/GlassRow';
import { colors, fontSizes, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

// Hints a plan keeps from its template (see templateToPlan). Missing values
// leave out their section; plans without a template show nothing.

export function SafetyHint({ hints }) {
  const { t } = useTranslation();
  if (!hints?.safety && !hints?.medicalClearance) {
    return null;
  }
  return <SafetyRow hints={hints} t={t} />;
}

// One compact glass row (shield + one word); the full text opens on tap.
function SafetyRow({ hints, t }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <SafetyBox>
      <GlassRow aria-expanded={open} aria-controls={id} onClick={() => setOpen(value => !value)}>
        <MdOutlineShield aria-hidden="true" />
        <Word>{t('plans.hints.safety')}</Word>
        {open ? <MdExpandLess aria-hidden="true" /> : <MdExpandMore aria-hidden="true" />}
      </GlassRow>
      <Collapse open={open}>
        <Safety id={id}>
          {hints.safety && <p>{hints.safety}</p>}
          {hints.medicalClearance && <p>{t('plans.hints.medicalClearance')}</p>}
        </Safety>
      </Collapse>
    </SafetyBox>
  );
}

export default function PlanHints({ hints }) {
  const { t } = useTranslation();
  if (!hints?.progression && !hints?.repsInReserve && !hints?.recovery) {
    return null;
  }
  return (
    <>
      {(hints.progression || hints.repsInReserve) && (
        <Section>
          <Heading>{t('plans.hints.progression')}</Heading>
          {hints.progression && <p>{hints.progression}</p>}
          {hints.repsInReserve && (
            <p>
              {t('exercise.rir')} {hints.repsInReserve}
            </p>
          )}
        </Section>
      )}
      {hints.recovery && (
        <Section>
          <Heading>{t('plans.hints.recovery')}</Heading>
          <p>{hints.recovery}</p>
        </Section>
      )}
    </>
  );
}

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
`;

const SafetyBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
`;

const Word = styled.span`
  flex: 1 1 auto;
`;

const Safety = styled(Section)`
  padding: ${space.md};
  border-left: 4px solid ${colors.primary};
  border-radius: ${radii.small};
  background-color: ${colors.surfaceMuted};
`;

const Heading = styled.h3`
  font-size: ${fontSizes.body};
`;
