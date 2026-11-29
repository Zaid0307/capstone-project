import { useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { MdUploadFile } from 'react-icons/md';
import { parsePlanFile } from './planFile';
import Button from '../ui/Button';
import { colors, fontSizes, space } from '../../styles/tokens';
import { useTranslation } from '../../i18n/LanguageContext';

// "Load a plan from a file" (E130): a button that opens the file choice; the
// file is checked (parsePlanFile) and added as a new own plan with onImport(plan).
export default function PlanFileImport({ onImport }) {
  const { t } = useTranslation();
  const id = useId();
  const input = useRef(null);
  const [message, setMessage] = useState({ text: '', isError: false });

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const result = file.size > 500_000 ? { error: 'tooLarge' } : parsePlanFile(await file.text());
    if (result.error) {
      setMessage({ text: t(`planFile.error.${result.error}`), isError: true });
      return;
    }
    onImport(result.plan);
    setMessage({ text: t('planFile.imported', { name: result.plan.nameOfWorkout }), isError: false });
  }

  return (
    <Wrapper>
      <input
        ref={input}
        id={`${id}-file`}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={handleFile}
        aria-label={t('planFile.import')}
      />
      <Button $variant="secondary" onClick={() => input.current?.click()}>
        <MdUploadFile aria-hidden="true" />
        {t('planFile.import')}
      </Button>
      <Status role={message.isError ? 'alert' : 'status'} $isError={message.isError}>
        {message.text}
      </Status>
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${space.xs};
`;

const Status = styled.p`
  min-height: 1.25em;
  color: ${props => (props.$isError ? colors.error : colors.textMuted)};
  font-size: ${fontSizes.caption};
`;
