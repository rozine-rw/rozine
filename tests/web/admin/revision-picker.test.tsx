import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vite-plus/test';
import { RevisionPicker } from '@/components/admin/revision-picker';

describe('Revision picker', () => {
    it('shows an empty note for a ticked item that carries none', () => {
        render(
            <RevisionPicker
                revisable={{ 'company.tin': 'TIN' }}
                value={[{ key: 'company.tin' } as never]}
                onChange={vi.fn()}
                idPrefix="test"
            />,
        );

        expect(screen.getByLabelText('TIN')).toBeChecked();
        expect(screen.getByRole('textbox')).toHaveValue('');
    });
});
