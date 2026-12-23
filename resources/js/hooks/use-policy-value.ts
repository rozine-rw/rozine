import { useTranslation } from '@/hooks/use-translation';
import { formatCount } from '@/lib/rozine/format';
import type { PolicyOption, PolicySetting } from '@/types/admin';

/** What a setting's value needs to be read as people write it. */
export type PolicyValueShape = Pick<PolicySetting, 'unit'> &
    Partial<Pick<PolicySetting, 'key' | 'options' | 'zero'>>;

/** A policy setting's value with its unit, as the Policies and Tasks pages show it. */
export function usePolicyValue(): (
    setting: PolicyValueShape,
    amount: number,
) => string {
    const { t } = useTranslation();

    return (setting, amount) => {
        if (setting.unit === 'choice') {
            return t(
                `admin.policy.option.${setting.key}.${setting.options?.[amount]}` as `admin.policy.option.${PolicyOption}`,
            );
        }

        if (amount === 0 && setting.zero) {
            return t(`admin.policy.term.${setting.zero}`);
        }

        switch (setting.unit) {
            case 'percent':
                return `${formatCount(amount)}%`;
            case 'rwf':
                return `RWF ${formatCount(amount)}`;
            case 'count':
                return formatCount(amount);
            case 'ratio':
                return `${(amount / 100).toFixed(2)}×`;
            case 'bps':
                return `${Number((amount / 100).toFixed(2))}%`;
            case 'day':
                return t('admin.policy_changes.day', { day: amount });
            default:
                return t(`admin.policy_changes.unit.${setting.unit}`, {
                    count: amount,
                });
        }
    };
}
