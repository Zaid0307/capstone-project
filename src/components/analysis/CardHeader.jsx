import { useId, useState } from 'react';
import { MdInfoOutline } from 'react-icons/md';
import PlateButton from '../ui/PlateButton';
import { useTranslation } from '../../i18n/LanguageContext';
import { CardTitle, Head, InfoPanel, Tools } from './styles';
import AppIcon from '../ui/AppIcon';

// Title row of a panel: the title, optional round tools on the right (e.g. the
// table switch) and an info button "i" that opens the explanation below the row.
// Render it as the first child of a Card (a flex column): the opened text is a sibling.
export default function CardHeader({ id, title, info, tools }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const infoId = useId();
  return (
    <>
      <Head>
        <CardTitle id={id}>{title}</CardTitle>
        {(info || tools) && (
          <Tools>
            {tools}
            {info && (
              <PlateButton
                aria-label={t('analysis.info')}
                aria-expanded={open}
                aria-controls={open ? infoId : undefined}
                onClick={() => setOpen(!open)}
              >
                <AppIcon id="action/info" fallback={<MdInfoOutline aria-hidden="true" />} />
              </PlateButton>
            )}
          </Tools>
        )}
      </Head>
      {info && open && <InfoPanel id={infoId}>{info}</InfoPanel>}
    </>
  );
}
