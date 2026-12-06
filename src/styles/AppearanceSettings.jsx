import styled from 'styled-components';
import { BiCheck } from 'react-icons/bi';
import InfoHint from '../components/ui/InfoHint';
import ScreenReaderOnly from '../components/ui/ScreenReaderOnly';
import { ChipChoice, ChipFieldset } from '../components/ui/chipChoice';
import { chipMotion } from './motion';
import { useTranslation } from '../i18n/LanguageContext';
import { ACCENTS, THEMES, accentColor } from './themes';
import { colors, radii, sizes, space } from './tokens';
import useAppearance from './useAppearance';

// Choice of surfaces (dark, light, white) and accent color (presets or any
// color), each as its own panel of a settings row. Stored on this device and,
// when signed in, in the account.
export function ThemeChoice() {
  const { t } = useTranslation();
  const { theme, setTheme } = useAppearance();
  return (
    <ChipFieldset>
      <ScreenReaderOnly as="legend">{t('settings.row.theme')}</ScreenReaderOnly>
      {THEMES.map(value => (
        <ChipChoice key={value}>
          <input type="radio" name="theme" value={value} checked={theme === value} onChange={() => setTheme(value)} />
          <span>{t(`appearance.themes.${value}`)}</span>
        </ChipChoice>
      ))}
    </ChipFieldset>
  );
}

export function useAccentName() {
  const { t } = useTranslation();
  const { accent } = useAppearance();
  const isCustom = !Object.hasOwn(ACCENTS, accent);
  return { accent, isCustom, name: t(`appearance.accents.${isCustom ? 'custom' : accent}`), color: accentColor(accent) };
}

export function AccentChoice() {
  const { t } = useTranslation();
  const { accent, setAccent } = useAppearance();
  const isCustom = !Object.hasOwn(ACCENTS, accent);

  return (
    <Wrapper>
      <Plates>
        <ScreenReaderOnly as="legend">{t('settings.row.accent')}</ScreenReaderOnly>
        {Object.entries(ACCENTS).map(([name, value]) => (
          <Plate key={name} style={{ '--plate': value }}>
            <input type="radio" name="accent" value={name} checked={accent === name} onChange={() => setAccent(name)} />
            <ScreenReaderOnly>{t(`appearance.accents.${name}`)}</ScreenReaderOnly>
            <BiCheck aria-hidden="true" />
          </Plate>
        ))}
        <Plate style={{ '--plate': isCustom ? accentColor(accent) : 'transparent' }} $custom>
          <input
            type="radio"
            name="accent"
            value="custom"
            checked={isCustom}
            onChange={() => setAccent(isCustom ? accent : '#8A5CF6')}
          />
          <ScreenReaderOnly>{t('appearance.accents.custom')}</ScreenReaderOnly>
          <BiCheck aria-hidden="true" />
        </Plate>
      </Plates>
      <ColorField>
        <label htmlFor="accentColor">{t('appearance.customColor')}</label>
        <input
          id="accentColor"
          type="color"
          value={accentColor(accent).toLowerCase()}
          onChange={event => setAccent(event.target.value.toUpperCase())}
        />
      </ColorField>
      <InfoHint>{t('appearance.hint')}</InfoHint>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: grid;
  gap: ${space.md};
  min-width: 0;
`;

const Plates = styled.fieldset`
  display: flex;
  flex-wrap: wrap;
  gap: ${space.md};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

// A round color plate; the check mark shows the chosen one (shape, not only color).
const Plate = styled.label`
  ${chipMotion}
  position: relative;
  display: grid;
  place-items: center;
  width: ${sizes.touchTarget};
  height: ${sizes.touchTarget};
  border: 2px solid ${colors.glassEdge};
  border-radius: 50%;
  background: ${props => (props.$custom ? `conic-gradient(var(--plate), #ff5d5d, #ffd23f, #5dff8a, #4da3ff, #a35dff, var(--plate))` : 'var(--plate)')};
  cursor: pointer;
  svg {
    color: ${colors.onPrimary};
    font-size: 1.5rem;
    opacity: 0;
    mix-blend-mode: normal;
  }
  input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }
  &:has(input:checked) {
    border-color: ${colors.text};
    box-shadow: 0 0 0 3px ${colors.background}, 0 0 0 5px ${colors.text};
  }
  &:has(input:checked) svg {
    opacity: 1;
  }
  &:has(input:focus-visible) {
    outline: 3px solid ${colors.focus};
    outline-offset: 5px;
  }
`;

const ColorField = styled.div`
  display: flex;
  align-items: center;
  gap: ${space.sm};
  label {
    color: ${colors.textMuted};
  }
  input {
    width: ${sizes.touchTarget};
    height: ${sizes.touchTarget};
    padding: 2px;
    border: 1px solid ${colors.line};
    border-radius: ${radii.small};
    background-color: ${colors.surface};
  }
`;
