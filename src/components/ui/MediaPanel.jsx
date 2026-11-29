import styled from 'styled-components';
import { colors } from '../../styles/tokens';

// Dark media area of the V7 look (#142238, radius 27) on Heute, Training and
// the exercise detail. `children` is the picture or animation (filled to the
// edges); name (18 bold) and subline (10) sit at the bottom left on a shade
// so they stay readable on any picture.
export default function MediaPanel({ title, subtitle, height = '268px', children, className, ...rest }) {
  return (
    <Panel $height={height} className={className} {...rest}>
      {children && <Media>{children}</Media>}
      {(title || subtitle) && (
        <Caption>
          {title && <Name>{title}</Name>}
          {subtitle && <Sub>{subtitle}</Sub>}
        </Caption>
      )}
    </Panel>
  );
}

const Panel = styled.figure`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: ${props => props.$height};
  margin: 0;
  overflow: hidden;
  border: 1px solid ${colors.mediaEdge};
  border-radius: 27px;
  background-color: ${colors.media};
  color: ${colors.onMedia};
`;

const Media = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  img,
  video,
  svg {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const Caption = styled.figcaption`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 40px 18px 16px;
  background: linear-gradient(180deg, transparent 0%, ${colors.mediaShade} 60%);
`;

const Name = styled.span`
  overflow-wrap: anywhere;
  font-size: 1.125rem;
  font-weight: 700;
`;

// 10 px as in Figma would be hard to read; 11 px is the lower limit here.
const Sub = styled.span`
  font-size: 0.6875rem;
  opacity: 0.9;
`;
