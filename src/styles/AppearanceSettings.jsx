import styled from 'styled-components';
import { useTranslation } from '../i18n/LanguageContext';
import { ACCENTS, THEMES, accentColor } from './themes';
import { colors, fontSizes, fontWeights, radii, sizes, space } from './tokens';
import useAppearance from './useAppearance';

// Choice of surfaces (dark, light, white) and accent color (presets or any color).
// Stored on this device and, when signed in, in the account.
export default function AppearanceSettings() {
  const { t } = useTranslation();
  const { theme, accent, setTheme, setAccent } = useAppearance();
  const isCustom = !Object.hasOwn(ACCENTS, accent);

  return (
    <Wrapper>
      <Fieldset>
        <Legend>{t('appearance.theme')}</Legend>
        <Choices>
          {THEMES.map(value => (
            <Choice key={value}>
              <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} />
              <span>{t(`appearance.themes.${value}`)}</span>
            </Choice>
          ))}
        </Choices>
      </Fieldset>

      <Fieldset aria-describedby="accentHint">
        <Legend>{t('appearance.accent')}</Legend>
        <Choices>
          {Object.entries(ACCENTS).map(([name, value]) => (
            <Choice key={name}>
              <input type="radio" name="accent" value={name} checked={accent === name} onChange={() => setAccent(name)} />
              <Swatch aria-hidden="true" style={{ backgroundColor: value }} />
              <span>{t(`appearance.accents.${name}`)}</span>
            </Choice>
          ))}
          <Choice>
            <input
              type="radio"
              name="accent"
              value="custom"
              checked={isCustom}
              onChange={() => setAccent(isCustom ? accent : '#8A5CF6')}
            />
            <span>{t('appearance.accents.custom')}</span>
          </Choice>
        </Choices>
        <ColorField>
          <label htmlFor="accentColor">{t('appearance.customColor')}</label>
          <input
            id="accentColor"
            type="color"
            value={accentColor(accent).toLowerCase()}
            onChange={event => setAccent(event.target.value.toUpperCase())}
          />
        </ColorField>
        <Muted id="accentHint">{t('appearance.hint')}</Muted>
      </Fieldset>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.lg};
`;

const Fieldset = styled.fieldset`
  display: flex;
  flex-direction: column;
  gap: ${space.sm};
  min-width: 0;
  border: none;
`;

const Legend = styled.legend`
  margin-bottom: ${space.sm};
  font-size: ${fontSizes.lead};
  font-weight: ${fontWeights.bold};
`;

const Choices = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(8rem, 100%), 1fr));
  gap: ${space.sm};
`;

const Choice = styled.label`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  min-height: ${sizes.touchTarget};
  padding: 0 ${space.md};
  border: 1px solid ${colors.border};
  border-radius: ${radii.small};
  background-color: ${colors.surface};
  cursor: pointer;
  input {
    width: 1.25rem;
    height: 1.25rem;
    accent-color: ${colors.primary};
  }
  &:has(input:checked) {
    border-color: ${colors.primary};
    background-color: ${colors.highlight};
    font-weight: ${fontWeights.medium};
  }
`;

const Swatch = styled.span`
  width: 1.25rem;
  height: 1.25rem;
  border: 1px solid ${colors.border};
  border-radius: 50%;
`;

const ColorField = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  input {
    width: ${sizes.touchTarget};
    height: ${sizes.touchTarget};
    padding: 2px;
    border: 1px solid ${colors.border};
    border-radius: ${radii.small};
    background-color: ${colors.surface};
  }
`;

const Muted = styled.p`
  color: ${colors.textMuted};
  font-size: ${fontSizes.caption};
`;
