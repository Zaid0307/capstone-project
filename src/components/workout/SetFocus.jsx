import { useState } from 'react';
import styled from 'styled-components';
import { MdAdd, MdFitnessCenter, MdRemove } from 'react-icons/md';
import { colors, fonts, fontWeights, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import DecimalInput from '../ui/DecimalInput';
import Icon from '../ui/icons/Icon';
import PlateButton from '../ui/PlateButton';
import Roll from '../ui/Roll';
import { duration, easing, stamp } from '../../styles/motion';
import { glassSurface, panelSurface, pressable, sheen } from '../ui/glass';
import AppIcon from '../ui/AppIcon';

// The current set of a running training (V10 "Training"): exercise name, set
// plates, last-time chip, big weight and reps with − / + plates (tap the number
// to type it), the progression chip and what comes next. The "Set done" button
// is the TrainingActionBar; the list of all sets stays below this block.
//
// sets: [{ id, number, state: 'done' | 'cur' | 'open' }]
// last: { text, label, onToggle } | null      suggest: { text, onApply } | null
// weight: { value, unit, step, ... } | null   amount: { value, step, key } (reps or seconds)
export default function SetFocus({ name, sets, current, total, last, weight, amount, suggest, next, missing = null, nudge = 0 }) {
  const { t, language } = useTranslation();
  const show = value => (value === null || value === undefined ? '–' : value.toLocaleString(language, { maximumFractionDigits: 2 }));
  const amountKey = amount.key; // 'reps' | 'seconds'

  return (
    <Wrapper aria-label={name}>
      <Name>{name}</Name>
      <Plates role="group" aria-label={t('workout.v10.setPlates', { current, total })}>
        {sets.map(set => (
          <i key={set.id} data-state={set.state} aria-hidden="true">
            {set.number}
          </i>
        ))}
      </Plates>
      {last && (
        <Chip type="button" aria-label={last.label} title={last.label} onClick={last.onToggle} disabled={!last.onToggle}>
          <Icon name="avg" size={16} />
          {last.text}
        </Chip>
      )}
      <Card>
        {weight && (
          <Stepper>
            <PlateButton
              aria-label={t('workout.v10.weightLess', { step: show(weight.step) })}
              onClick={() => weight.onChange(Math.max(0, Math.round(((weight.value ?? 0) - weight.step) * 100) / 100))}
            >
              <AppIcon id="action/minus" fallback={<MdRemove aria-hidden="true" />} />
            </PlateButton>
            <Value>
              <NumberField
                label={t('workout.v10.weightField')}
                shown={show(weight.value)}
                decimal
                value={weight.value}
                onChange={weight.onChange}
                needed={missing === 'weight'}
                nudge={nudge}
              />
              <small>kg</small>
            </Value>
            <PlateButton
              aria-label={t('workout.v10.weightMore', { step: show(weight.step) })}
              onClick={() => weight.onChange(Math.round(((weight.value ?? 0) + weight.step) * 100) / 100)}
            >
              <AppIcon id="action/plus" fallback={<MdAdd aria-hidden="true" />} />
            </PlateButton>
          </Stepper>
        )}
        {suggest && (
          <Suggest type="button" aria-label={suggest.label} onClick={suggest.onApply}>
            <Icon name="up" size={16} />
            {suggest.text}
          </Suggest>
        )}
        <Stepper>
          <PlateButton
            aria-label={t(`workout.v10.${amountKey}Less`, { step: show(amount.step) })}
            onClick={() => amount.onChange(Math.max(0, (amount.value ?? 0) - amount.step))}
          >
            <AppIcon id="action/minus" fallback={<MdRemove aria-hidden="true" />} />
          </PlateButton>
          <Value>
            <NumberField
              label={t(amountKey === 'seconds' ? 'workout.v10.secondsField' : 'workout.v10.repsField')}
              shown={show(amount.value)}
              value={amount.value}
              onChange={amount.onChange}
              needed={missing === 'amount'}
              nudge={nudge}
            />
            <small>{amountKey === 'seconds' ? 's' : t('workout.reps')}</small>
          </Value>
          <PlateButton
            aria-label={t(`workout.v10.${amountKey}More`, { step: show(amount.step) })}
            onClick={() => amount.onChange((amount.value ?? 0) + amount.step)}
          >
            <AppIcon id="action/plus" fallback={<MdAdd aria-hidden="true" />} />
          </PlateButton>
        </Stepper>
      </Card>
      {next && (
        <Next aria-label={t('workout.v10.nextLabel', { name: next.name, dose: next.dose })}>
          <span className="eyebrow">{t('workout.v10.next')}</span>
          <span className="icon">
            <MdFitnessCenter aria-hidden="true" />
          </span>
          <b>{next.name}</b>
          <span className="dose">{next.dose}</span>
        </Next>
      )}
    </Wrapper>
  );
}

// A big number that turns into an input when tapped; blur or Enter closes it.
// needed: the value is missing (marked); each nudge tap opens the field to type it.
function NumberField({ label, shown, decimal = false, value, onChange, needed = false, nudge = 0 }) {
  const [isEditing, setIsEditing] = useState(false);
  // A new nudge tap opens the field (state adjusted while rendering, not in an effect).
  const [seenNudge, setSeenNudge] = useState(nudge);
  if (nudge !== seenNudge) {
    setSeenNudge(nudge);
    if (needed) setIsEditing(true);
  }
  if (!isEditing) {
    return (
      <Big type="button" $needed={needed} aria-label={`${label}: ${shown}`} onClick={() => setIsEditing(true)}>
        <Roll value={value}>{shown}</Roll>
      </Big>
    );
  }
  const close = () => setIsEditing(false);
  const onKeyDown = event => {
    if (event.key === 'Enter' || event.key === 'Escape') close();
  };
  return decimal ? (
    <DecimalInput
      as={BigInput}
      autoFocus
      aria-label={label}
      value={value}
      onValueChange={onChange}
      onFocus={event => event.target.select()}
      onKeyDown={onKeyDown}
      onBlur={close}
    />
  ) : (
    <BigInput
      type="number"
      min="0"
      inputMode="numeric"
      autoFocus
      aria-label={label}
      value={value ?? ''}
      onChange={event => onChange(event.target.value === '' ? null : Number(event.target.value))}
      onFocus={event => event.target.select()}
      onKeyDown={onKeyDown}
      onBlur={close}
    />
  );
}

const Wrapper = styled.section`
  display: grid;
  justify-items: start;
  gap: 0;
`;

const Name = styled.h2`
  margin-top: ${space.lg};
  font-family: ${fonts.heading};
  font-size: clamp(2.5rem, 13vw, 3.5rem);
  font-weight: ${fontWeights.display};
  line-height: 0.95;
  text-transform: uppercase;
`;

const Plates = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: ${space.md};
  i {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border: 2px dashed ${colors.line};
    border-radius: 50%;
    color: ${colors.textMuted};
    font-family: ${fonts.heading};
    font-size: 0.9375rem;
    font-style: normal;
    font-weight: ${fontWeights.display};
  }
  i[data-state='done'] {
    border: 0;
    background-color: ${colors.accent};
    color: ${colors.onPrimary};
    animation: ${stamp} ${duration.slow} ${easing.spring};
  }
  i[data-state='cur'] {
    border-style: solid;
    border-color: ${colors.text};
    color: ${colors.text};
  }
`;

const Chip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  margin-top: ${space.md};
  padding: 0 14px;
  border-radius: 14px;
  color: ${colors.textMuted};
  font-size: 0.875rem;
  font-weight: ${fontWeights.bold};
  font-variant-numeric: tabular-nums;
  ${glassSurface}
  ${pressable}
`;

const Card = styled.div`
  display: grid;
  gap: ${space.md};
  width: 100%;
  margin-top: ${space.md};
  padding: ${space.lg};
  border-radius: 28px;
  ${panelSurface}
`;

const Stepper = styled.div`
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr) 52px;
  align-items: center;
  gap: 10px;
`;

const Value = styled.div`
  display: grid;
  justify-items: center;
  min-width: 0;
  small {
    color: ${colors.textMuted};
    font-size: 0.75rem;
    font-weight: ${fontWeights.display};
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
`;

const bigNumber = `
  width: 100%;
  min-height: 64px;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font-family: ${fonts.heading};
  font-size: 4.5rem;
  font-weight: ${fontWeights.display};
  font-variant-numeric: tabular-nums;
  line-height: 0.95;
  text-align: center;
`;

const Big = styled.button`
  ${bigNumber}
  cursor: text;
  ${props => props.$needed && `border-bottom: 2px dashed ${colors.accent}; border-radius: 0;`}
`;

const BigInput = styled.input`
  ${bigNumber}
  border-bottom: 2px solid ${colors.accent};
  border-radius: 0;
  -moz-appearance: textfield;
  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    margin: 0;
    -webkit-appearance: none;
  }
`;

const Suggest = styled.button`
  justify-self: center;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 13px;
  color: ${colors.accent};
  font-size: 0.875rem;
  font-weight: ${fontWeights.display};
  ${glassSurface}
  ${sheen()}
  ${pressable}
`;

const Next = styled.div`
  display: grid;
  grid-template-columns: auto 36px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  width: 100%;
  margin-top: ${space.lg};
  padding: 12px 14px;
  border-radius: 20px;
  ${glassSurface}
  .eyebrow {
    color: ${colors.textMuted};
    font-size: 0.75rem;
    font-weight: ${fontWeights.display};
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
  .icon {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 12px;
    background-color: ${colors.accentSoft};
    color: ${colors.accent};
    font-size: 1.25rem;
  }
  b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .dose {
    color: ${colors.textMuted};
    font-family: ${fonts.heading};
    font-size: 1.25rem;
    font-weight: ${fontWeights.display};
  }
`;
