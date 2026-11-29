import { useId } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { BiChevronRight } from 'react-icons/bi';
import { colors, motion } from '../../styles/tokens';

// A row card of the V7 look ("List Row", 342 x 76, radius 22): title 16 bold,
// description 12 grey. Also the second action of a screen ("Training
// abschließen / Zur Zusammenfassung"). With `to` it is a link, with `onClick`
// a button, otherwise plain content. `leading` takes an icon or picture,
// `trailing` replaces the arrow shown for links and buttons.
export default function ListRow({ title, description, to, onClick, leading, trailing, className, ...rest }) {
  const isAction = Boolean(to || onClick);
  const id = useId();
  // Links and buttons are named by the title alone; the description is read
  // as their description (so "Brust" stays "Brust" for screen readers).
  const names = isAction
    ? { 'aria-labelledby': `${id}-title`, 'aria-describedby': description ? `${id}-text` : undefined }
    : {};
  const body = (
    <>
      {leading && <Leading aria-hidden="true">{leading}</Leading>}
      <Text>
        <Title id={`${id}-title`}>{title}</Title>
        {description && <Description id={`${id}-text`}>{description}</Description>}
      </Text>
      {trailing ?? (isAction && <BiChevronRight aria-hidden="true" />)}
    </>
  );
  if (to) {
    return (
      <Row as={Link} to={to} className={className} {...names} {...rest}>
        {body}
      </Row>
    );
  }
  if (onClick) {
    return (
      <Row as="button" type="button" onClick={onClick} className={className} {...names} {...rest}>
        {body}
      </Row>
    );
  }
  return (
    <Row className={className} {...rest}>
      {body}
    </Row>
  );
}

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  min-height: 76px;
  padding: 14px 18px;
  border: 1px solid ${colors.line};
  border-radius: 22px;
  background-color: ${colors.glass};
  color: ${colors.text};
  font: inherit;
  text-align: left;
  text-decoration: none;
  transition: background-color ${motion.fast};
  & > svg {
    flex-shrink: 0;
    font-size: 1.375rem;
    color: ${colors.textMuted};
  }
  &:is(a, button):hover {
    background-color: ${colors.glassStrong};
  }
`;

const Leading = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${colors.link};
  font-size: 1.5rem;
`;

const Text = styled.span`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const Title = styled.span`
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
`;

const Description = styled.span`
  overflow-wrap: anywhere;
  color: ${colors.textMuted};
  font-size: 0.75rem;
`;
