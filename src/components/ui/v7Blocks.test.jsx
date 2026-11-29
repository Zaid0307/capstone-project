import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, Route, Routes } from 'react-router-dom';
import ListRow from './ListRow';
import MediaPanel from './MediaPanel';
import Metric from './Metric';
import PrimaryAction from './PrimaryAction';
import { renderWithProviders } from '../../test-utils';

describe('V7 building blocks', () => {
  it('ListRow works as link, button or plain row', async () => {
    const onClick = vi.fn();
    renderWithProviders(
      <>
        <ListRow to="/summary" title="Training abschließen" description="Zur Zusammenfassung" />
        <ListRow onClick={onClick} title="Vorne / Hinten" description="Ansicht wechseln" />
        <ListRow title="Satz 1 · 15 Wiederholungen" description="Bestätigt" />
        <Routes>
          <Route path="/" element={null} />
          <Route path="/summary" element={<p>Summary page</p>} />
        </Routes>
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: /Vorne \/ Hinten/ }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByText('Satz 1 · 15 Wiederholungen').closest('a, button')).toBeNull();
    await userEvent.click(screen.getByRole('link', { name: /Training abschließen/ }));
    expect(screen.getByText('Summary page')).toBeInTheDocument();
  });

  it('Metric, PrimaryAction and MediaPanel show their content', () => {
    renderWithProviders(
      <>
        <Metric value="2 / 3" unit="Trainings diese Woche" />
        <PrimaryAction as={Link} to="/training">
          Training starten
        </PrimaryAction>
        <MediaPanel title="Beckenheben" subtitle="Studio-Test">
          <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="Beckenheben, Bewegung" />
        </MediaPanel>
      </>
    );
    expect(screen.getByText('2 / 3').parentElement).toHaveTextContent('2 / 3Trainings diese Woche');
    expect(screen.getByRole('link', { name: 'Training starten' })).toHaveAttribute('href', '/training');
    expect(screen.getByRole('figure')).toHaveTextContent('Beckenheben');
    expect(screen.getByRole('img', { name: 'Beckenheben, Bewegung' })).toBeInTheDocument();
  });
});
