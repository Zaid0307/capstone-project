import styled from 'styled-components';
import { colors, fontWeights, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { alertRestEnd, canKeepAwake, canVibrate, prepareSound, useTrainingAlerts } from './trainingAlerts';

// Part of the training settings (E109): screen stays on during a training,
// vibration and sound at the end of a rest. Says when the browser cannot do it.
export default function TrainingAlertSettings() {
  const { t } = useTranslation();
  const [alerts, change] = useTrainingAlerts();
  const options = [
    { name: 'keepAwake', supported: canKeepAwake() },
    { name: 'vibrate', supported: canVibrate() },
    { name: 'sound', supported: true },
  ];

  function toggle(name, value) {
    change(name, value);
    // Turning the sound on plays it once, so it can be heard (and unlocked).
    if (name === 'sound' && value) {
      prepareSound();
      alertRestEnd({ vibrate: false, sound: true });
    }
  }

  return (
    <Fieldset>
      <legend>{t('trainingAlerts.legend')}</legend>
      {options.map(({ name, supported }) => (
        <Option key={name}>
          <input type="checkbox" checked={alerts[name]} onChange={event => toggle(name, event.target.checked)} />
          <span>
            {t(`trainingAlerts.${name}`)}
            {!supported && <Hint>{t(`trainingAlerts.${name}Unsupported`)}</Hint>}
          </span>
        </Option>
      ))}
    </Fieldset>
  );
}

const Fieldset = styled.fieldset`
  display: grid;
  gap: ${space.xs};
  margin-top: ${space.md};
  border: 0;
  legend {
    margin-bottom: ${space.xs};
    font-weight: ${fontWeights.bold};
  }
`;

const Option = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  input {
    flex-shrink: 0;
    width: 1.25rem;
    height: 1.25rem;
    accent-color: ${colors.primary};
  }
  span {
    display: grid;
  }
`;

const Hint = styled.small`
  color: ${colors.textMuted};
`;
