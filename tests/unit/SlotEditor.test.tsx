import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SlotEditor } from '@/components/editor/SlotEditor';

describe('SlotEditor', () => {
  it('renders the instagram services grid slot editors in declaration order', () => {
    render(<SlotEditor templateId="instagram-services-grid" platform="instagram" />);

    expect(screen.getByText('Tag Badge')).toBeInTheDocument();
    expect(screen.getByText('Headline')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getAllByLabelText(/Services item/i)).toHaveLength(4);
  });
});
