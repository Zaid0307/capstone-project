import { render, screen } from '@testing-library/react';
import PlateButton from './PlateButton';

describe('PlateButton', () => {
  it('is a button named by its aria-label and has the inner ring marker', () => {
    render(<PlateButton aria-label="Profil">A</PlateButton>);
    const button = screen.getByRole('button', { name: 'Profil' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveAttribute('data-plate');
    expect(button.className).toMatch(/\S/);
  });

  it('refuses to render without an aria-label', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<PlateButton>A</PlateButton>)).toThrow(/aria-label/);
    spy.mockRestore();
  });
});
