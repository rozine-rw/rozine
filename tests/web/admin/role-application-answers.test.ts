import { describe, expect, it } from 'vite-plus/test';
import { answerAt, flagKey } from '@/lib/role-application-answers';

describe('Role application answers', () => {
    it('flags an old address or district item under the address', () => {
        expect(flagKey('company.registered_address')).toBe('company.address');
        expect(flagKey('company.district')).toBe('company.address');
        expect(flagKey('company.tin')).toBe('company.tin');
    });

    it('reads the five address parts together, blank where one is missing', () => {
        expect(
            answerAt(
                { company: { province: 'Kigali City', district: 'Gasabo' } },
                'company.address',
            ),
        ).toEqual({
            province: 'Kigali City',
            district: 'Gasabo',
            sector: '',
            cell: '',
            street: '',
        });
        expect(answerAt({}, 'company.address')).toBeUndefined();
        expect(
            answerAt(undefined, 'company.registered_address'),
        ).toBeUndefined();
    });

    it('reads a dotted answer, and nothing past a missing or plain value', () => {
        expect(answerAt({ company: { tin: '123' } }, 'company.tin')).toBe(
            '123',
        );
        expect(answerAt({ company: null }, 'company.tin')).toBeUndefined();
        expect(answerAt({ company: 'x' }, 'company.tin')).toBeUndefined();
    });
});
