import styled from 'styled-components';
import { BiDumbbell } from 'react-icons/bi';
import { colors, fonts, fontWeights, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import AppIcon from '../ui/AppIcon';
import IllustrationMedia from '../ui/IllustrationMedia';
import { typeIconId, typeLoopId } from '../../assets/iconIds';
import { useTestAssets } from '../../assets/testAssets';
import { KIND_FILTERS } from '../../utils/exerciseFilters';

// "More types of training" (V9, E151): tiles for yoga, Pilates, mobility ... that
// set the existing type filter. `images` can map a kind to a render URL later.
export const TYPE_TILES = KIND_FILTERS.filter(kind => kind !== 'strength');

export default function ExerciseTypeTiles({ counts, onChoose, images = {} }) {
  const { t } = useTranslation();
  const { icons } = useTestAssets();
  return (
    <>
      <Heading>{t('exercisesPage.moreTypes')}</Heading>
      <Grid>
        {TYPE_TILES.map(kind => {
          const iconId = typeIconId(kind);
          // With the graphics team's illustration (E174): large (96 px) above the name.
          const hasIllustration = !images[kind] && Boolean(iconId && icons?.[iconId]);
          return (
            <li key={kind}>
              <Tile type="button" onClick={() => onChoose(kind)}>
                {images[kind] ? (
                  <img src={images[kind]} alt="" loading="lazy" />
                ) : hasIllustration ? (
                  <Illustration id={iconId} size="6rem" loopId={typeLoopId(kind)} />
                ) : (
                  <TypeIcon id={iconId} size="1.75rem" fallback={<BiDumbbell aria-hidden="true" />} />
                )}
                <Name>{t(`exerciseFilters.kindNames.${kind}`)}</Name>
                <Count>{t('exercisesPage.exerciseCount', { count: counts?.kinds?.[kind] ?? 0 })}</Count>
                {!images[kind] && !hasIllustration && <Chip>{t('exercisesPage.imageChip')}</Chip>}
              </Tile>
            </li>
          );
        })}
      </Grid>
    </>
  );
}

const Heading = styled.h2`
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: ${fontWeights.display};
  text-transform: uppercase;
`;

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${space.md};
  list-style: none;
`;

const Tile = styled.button`
  position: relative;
  display: grid;
  align-content: end;
  gap: 2px;
  width: 100%;
  height: 100%;
  min-height: 110px;
  padding: ${space.lg};
  overflow: hidden;
  border: 1px solid ${colors.line};
  border-radius: ${radii.large};
  background: ${colors.surface};
  color: ${colors.text};
  font: inherit;
  text-align: left;
  &:hover {
    background: ${colors.surfaceMuted};
  }
  & > svg {
    position: absolute;
    top: ${space.md};
    left: ${space.lg};
    color: ${colors.textMuted};
    font-size: 1.75rem;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

// The graphics team's icon sits where the placeholder icon sits.
const TypeIcon = styled(AppIcon)`
  position: absolute;
  top: ${space.md};
  left: ${space.lg};
  color: ${colors.textMuted};
`;

// `&&` outranks the tile's `img` rule that stretches a full-bleed render.
const Illustration = styled(IllustrationMedia)`
  && {
    position: relative;
    width: 6rem;
    height: 6rem;
    margin-bottom: ${space.sm};
    img,
    video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }
`;

const Name = styled.span`
  position: relative;
  font-family: ${fonts.heading};
  font-size: 1.5rem;
  font-weight: ${fontWeights.display};
  line-height: 1;
  text-transform: uppercase;
  overflow-wrap: anywhere;
`;

const Count = styled.span`
  position: relative;
  color: ${colors.textMuted};
  font-size: 0.8125rem;
`;

const Chip = styled.span`
  position: absolute;
  top: ${space.md};
  right: ${space.md};
  padding: 2px ${space.sm};
  border-radius: ${radii.pill};
  background: ${colors.glass};
  color: ${colors.textMuted};
  font-size: 0.6875rem;
  font-weight: ${fontWeights.bold};
`;
