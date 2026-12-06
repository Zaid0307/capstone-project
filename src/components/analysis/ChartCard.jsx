import { useId, useState } from 'react';
import { MdBarChart, MdTableChart } from 'react-icons/md';
import PlateButton from '../ui/PlateButton';
import ScreenReaderOnly from '../ui/ScreenReaderOnly';
import { useTranslation } from '../../i18n/LanguageContext';
import CardHeader from './CardHeader';
import { Card, Muted } from './styles';

// A dashboard card: title, optional subtitle, a chart with a short description for
// screen readers, and a round switch to the same numbers as a table (spec 4, "Karten").
// renderChart({ titleId, descriptionId }) draws the chart; without it (empty or
// too little data) the card shows its children only. `info` is the explanation
// behind the "i" button.
export default function ChartCard({
  title,
  subtitle,
  summary,
  renderChart,
  table,
  children,
  footer,
  info,
}) {
  const { t } = useTranslation();
  const [showTable, setShowTable] = useState(false);
  const id = useId();
  const titleId = `${id}title`;
  const descriptionId = `${id}description`;
  const hasChart = Boolean(renderChart);

  return (
    <Card aria-labelledby={titleId}>
      <CardHeader
        id={titleId}
        title={title}
        info={hasChart ? info : null}
        tools={
          hasChart && table ? (
            // A toggle keeps its name; aria-pressed tells whether the table is shown.
            <PlateButton
              aria-label={t('analysis.table.show')}
              aria-pressed={showTable}
              onClick={() => setShowTable(!showTable)}
            >
              {showTable ? (
                <MdBarChart aria-hidden="true" />
              ) : (
                <MdTableChart aria-hidden="true" />
              )}
            </PlateButton>
          ) : null
        }
      />
      {subtitle && <Muted>{subtitle}</Muted>}
      {children}
      {hasChart && (
        <>
          {summary && (
            <ScreenReaderOnly id={descriptionId}>{summary}</ScreenReaderOnly>
          )}
          {showTable
            ? table
            : renderChart({
                titleId,
                descriptionId: summary ? descriptionId : undefined,
              })}
        </>
      )}
      {footer}
    </Card>
  );
}
