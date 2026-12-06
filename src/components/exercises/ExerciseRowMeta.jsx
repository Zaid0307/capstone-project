import styled from 'styled-components';
import { EquipmentGlyph, LevelBars, TimerGlyph, exerciseFacts } from './exerciseFacts';
import { colors, fontWeights } from '../../styles/tokens';
import AppIcon from '../ui/AppIcon';
import { equipmentIconId } from '../../assets/iconIds';
import { useTranslation } from '../../i18n/LanguageContext';

// Icon strip of an exercise row (V10, variant B): equipment glyph + word, level
// bars + word, "sets × reps", timer + rest. Every fact has a spoken label as
// visually hidden text (not role="img": lists show dozens of rows, and plain
// text keeps them light for assistive technology and for role queries).
export default function ExerciseRowMeta({ exercise }) {
  const { t, language } = useTranslation();
  const facts = exerciseFacts(exercise, t, language);
  return (
    <Strip>
      <Fact>
          <Hidden>{facts.equipmentLabel}</Hidden>
        <GlyphIcon id={equipmentIconId(exercise.equipment?.[0] ?? 'bodyweight')} size="16px" fallback={<EquipmentGlyph aria-hidden="true" />} />
        <span aria-hidden="true">{facts.equipment}</span>
      </Fact>
      {facts.level && (
        <Fact>
          <Hidden>{facts.levelLabel}</Hidden>
          <LevelBars count={facts.bars} decorative />
          <span aria-hidden="true">{facts.level}</span>
        </Fact>
      )}
      {facts.sets && (
        <Fact>
          <Hidden>{facts.doseLabel}</Hidden>
          <span aria-hidden="true">
            {facts.sets} × {facts.range}
          </span>
        </Fact>
      )}
      {facts.rest && (
        <Fact>
          <Hidden>{facts.restLabel}</Hidden>
          <TimerGlyph aria-hidden="true" />
          <span aria-hidden="true">{facts.rest}</span>
        </Fact>
      )}
    </Strip>
  );
}

const Strip = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 4px;
`;

// App icon (mask) in the accent colour, like the react-icons beside it.
const GlyphIcon = styled(AppIcon)`
  color: ${colors.accent};
`;

const Hidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
`;

const Fact = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 26px;
  padding: 0 8px;
  border-radius: 999px;
  background-color: ${colors.surfaceMuted};
  color: ${colors.text};
  font-size: 0.75rem;
  font-weight: ${fontWeights.bold};
  svg:not([role]) {
    width: 16px;
    height: 16px;
    color: ${colors.accent};
  }
`;
