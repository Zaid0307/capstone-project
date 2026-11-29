import styled from 'styled-components';
import { SetupFields } from '../planEditor/PlanSetupFields';
import { colors, fontWeights, sizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import useTrainingEquipment, { EQUIPMENT_PLACES, withPlace, withToggled } from './useTrainingEquipment';

// "Training settings" (E93): where you usually train and which equipment you
// have. The exercise library and the exercise selection then show matching
// exercises first; a plan's own equipment still wins in its editor.
export default function TrainingEquipmentSettings() {
  const { t } = useTranslation();
  const [setting, setSetting] = useTrainingEquipment();

  return (
    <Wrapper>
      <SetupFields
        name="profilePlace"
        legend={t('trainingEquipment.place')}
        places={EQUIPMENT_PLACES}
        placeLabel={value => t(`trainingEquipment.places.${value}`)}
        place={setting?.place ?? null}
        equipment={setting?.equipment ?? []}
        listFor={value => value !== 'gym'}
        onPlace={value => setSetting(withPlace(setting, value))}
        onToggle={item => setSetting(withToggled(setting, item))}
      />
      {setting ? (
        <Clear type="button" onClick={() => setSetting(null)}>
          {t('trainingEquipment.clear')}
        </Clear>
      ) : (
        <Hint>{t('trainingEquipment.none')}</Hint>
      )}
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
`;

const Clear = styled.button`
  align-self: flex-start;
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.xs};
  border: none;
  background: none;
  color: ${colors.link};
  font-weight: ${fontWeights.bold};
`;

const Hint = styled.p`
  color: ${colors.textMuted};
  font-size: 0.875rem;
`;
