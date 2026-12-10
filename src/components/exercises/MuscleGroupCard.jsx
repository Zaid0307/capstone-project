import { Link } from 'react-router-dom';
import styled from 'styled-components';
import MiniFigure from '../figure/MiniFigure';
import { muscleGroupCard } from '../figure/muscleGroupCards';
import { colors, fonts, fontWeights, radii, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';
import { routes } from '../../routes';
import AppIcon from '../ui/AppIcon';
import IllustrationMedia from '../ui/IllustrationMedia';
import MuscleViewSwitcher from './MuscleViewSwitcher';
import { muscleBackId, muscleBackTargetId, muscleIconId, muscleTargetId } from '../../assets/iconIds';
import { useTestAssets } from '../../assets/testAssets';

// Large muscle group card of the V9 overview (E151): name huge and uppercase on
// the left, exercise count below, figure on the right. `image` is the slot for
// the graphics team's render; without it the schematic figure is drawn with the
// group's muscles in red, cropped per muscleGroupCards.js.
export default function MuscleGroupCard({ group, count, image }) {
  const { t, language } = useTranslation();
  const card = muscleGroupCard(group, { language });
  const marked = new Set(card.regions);
  const { icons } = useTestAssets();
  const iconId = muscleIconId(group);
  // With the graphics team's illustration (E174): drawn large (112 px) instead of
  // the schematic figure and the small icon; without it everything stays as before.
  const hasIllustration = !image && Boolean(iconId && icons?.[iconId]);
  // With a back view (E177) front and back share the slot; the switcher is a button
  // beside the link (a button inside a link is invalid), laid over the empty slot.
  const backId = muscleBackId(group);
  const hasBack = hasIllustration && Boolean(backId && icons?.[backId]);

  const cardLink = (
    <Card to={routes.muscleGroup(group)} aria-label={t(`muscle.${group}`)}>
      <Text>
        {!hasIllustration && <AppIcon id={iconId} size="2rem" />}
        <Name>{t(`muscle.${group}`)}</Name>
        <Count>{t('exercisesPage.exerciseCount', { count })}</Count>
      </Text>
      {hasBack ? (
        <Illustration aria-hidden="true" />
      ) : hasIllustration ? (
        <Illustration>
          <IllustrationMedia id={iconId} size="7rem" targetId={muscleTargetId(group)} />
        </Illustration>
      ) : (
        <Picture>
          {image ? (
            <img src={image} alt="" loading="lazy" />
          ) : (
            <MiniFigure view={card.view} crop={card.crop} levelOf={id => (marked.has(id) ? 'primary' : null)} />
          )}
        </Picture>
      )}
      {!image && !hasIllustration && <Chip>{t('exercisesPage.schemeChip')}</Chip>}
    </Card>
  );
  if (!hasBack) return cardLink;
  return (
    <Frame>
      {cardLink}
      <Switch>
        <MuscleViewSwitcher
          name={t(`muscle.${group}`)}
          size="7rem"
          frontId={iconId}
          backId={backId}
          frontTargetId={muscleTargetId(group)}
          backTargetId={muscleBackTargetId(group)}
        />
      </Switch>
    </Frame>
  );
}

const Frame = styled.div`
  position: relative;
`;

const Switch = styled.div`
  position: absolute;
  right: ${space.lg};
  bottom: ${space.lg};
`;

const Card = styled(Link)`
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${space.sm};
  min-height: 150px;
  padding: ${space.lg};
  overflow: hidden;
  border: 1px solid ${colors.line};
  border-radius: ${radii.large};
  background: ${colors.surface};
  color: ${colors.text};
  text-decoration: none;
  &:hover {
    background: ${colors.surfaceMuted};
  }
`;

const Text = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  gap: 2px;
  min-width: 0;
  max-width: 54%;
`;

const Name = styled.span`
  font-family: ${fonts.heading};
  font-size: clamp(1.75rem, 8vw, 2.5rem);
  font-weight: ${fontWeights.display};
  line-height: 1;
  text-transform: uppercase;
  overflow-wrap: anywhere;
`;

const Count = styled.span`
  color: ${colors.textMuted};
  font-size: 0.8125rem;
  font-weight: ${fontWeights.medium};
`;

const Picture = styled.span`
  position: absolute;
  top: ${space.sm};
  right: ${space.sm};
  bottom: ${space.xl};
  width: 42%;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Illustration = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 7rem;
  height: 7rem;
`;

const Chip = styled.span`
  position: absolute;
  right: ${space.md};
  bottom: ${space.sm};
  padding: 2px ${space.sm};
  border-radius: ${radii.pill};
  background: ${colors.glass};
  color: ${colors.textMuted};
  font-size: 0.6875rem;
  font-weight: ${fontWeights.bold};
`;
