import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SlotEditor } from '@/components/editor/SlotEditor';
import { ImageSlot, resolveImageRead } from '@/components/editor/slots/ImageSlot';

describe('SlotEditor', () => {
  it('renders the instagram services grid slot editors in declaration order', () => {
    render(<SlotEditor templateId="instagram-services-grid" platform="instagram" />);

    expect(screen.getByText('Tag Badge')).toBeInTheDocument();
    expect(screen.getByText('Headline')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getAllByLabelText(/Services item/i)).toHaveLength(4);
  });

  it('keeps draft image alt text before a file is selected without writing an empty image', () => {
    const onChange = vi.fn();

    render(
      <ImageSlot
        id="hero"
        slot={{ type: 'image', label: 'Hero Image', aspectRatio: '1:1', aiFillable: false }}
        value={null}
        onChange={onChange}
      />,
    );

    const altInput = screen.getByLabelText('Hero Image alt text');
    fireEvent.change(altInput, { target: { value: 'Website mockup' } });

    expect(altInput).toHaveValue('Website mockup');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores stale image reads when a newer file selection is active', () => {
    expect(resolveImageRead(1, 2, 'data:first.png', 'First')).toBeNull();
    expect(resolveImageRead(2, 2, 'data:second.png', 'Second')).toEqual({
      src: 'data:second.png',
      alt: 'Second',
    });
  });
});
