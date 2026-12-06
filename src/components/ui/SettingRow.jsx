import { useId } from 'react';
import styled from 'styled-components';
import { BiChevronDown } from 'react-icons/bi';
import { colors, fontWeights, radii, space } from '../../styles/tokens';
import Collapse from './Collapse';
import GlassRow from './GlassRow';
import { panelSurface } from './glass';

// One setting as a glass row (V10): icon, one short word and the current value
// on the right. Tapping opens the choice below the row as a calm panel.
// `valueLabel` is the value as text for the row's accessible name; `value` is
// what is shown (it may be a swatch or a picture).
export default function SettingRow({ id, icon, label, value, valueLabel, open, onToggle, children }) {
  const panelId = useId();
  return (
    <Item id={id}>
      <Head aria-expanded={open} aria-controls={panelId} onClick={onToggle}>
        {icon}
        <Label>{label}</Label>
        {valueLabel && <span className="visually-hidden"> · {valueLabel}</span>}
        <Value aria-hidden="true">{value}</Value>
        <Chevron aria-hidden="true" $open={open} />
      </Head>
      <Collapse open={open} id={panelId}>
        <Panel role="group" aria-label={label}>
          {children}
        </Panel>
      </Collapse>
    </Item>
  );
}

const Item = styled.div`
  display: grid;
  gap: ${space.sm};
  min-width: 0;
  scroll-margin-top: ${space.lg};
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
`;

const Head = styled(GlassRow)`
  min-height: 60px;
`;

const Label = styled.span`
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-width: 0;
  overflow-wrap: break-word;
  hyphens: auto;
`;

const Value = styled.span`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: ${space.sm};
  flex-shrink: 0;
  max-width: 45%;
  color: ${colors.textMuted};
  font-weight: ${fontWeights.medium};
  overflow-wrap: anywhere;
  text-align: right;
`;

const Chevron = styled(BiChevronDown)`
  transition: transform 240ms;
  transform: rotate(${props => (props.$open ? '180deg' : '0')});
  color: ${colors.textMuted} !important;
  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Panel = styled.div`
  display: grid;
  gap: ${space.md};
  min-width: 0;
  padding: ${space.lg};
  border-radius: ${radii.small};
  ${panelSurface}
`;
