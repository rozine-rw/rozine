import type { DealPerk } from '@/types/perks';

/** One business the phone may hold while nearby alerts are on (BRS v4.1 MAP-R04). */
export type NearbyBusiness = {
    id: string;
    name: string;
    /** Each verified location shown with an Exact pin; never a District centre. */
    sites: { latitude: number; longitude: number }[];
    /** The perk the Investor can still use this month, with the uses left; null otherwise. */
    perk: (DealPerk & { uses_left: number }) | null;
    /** The held card the alert opens. */
    link: { url: string; method: 'get' };
};

/** An alert Rozine agreed to send: which business, and where its tap is recorded. */
export type NearbyAlert = {
    id: string;
    business: NearbyBusiness;
    opened: { url: string; method: 'post' };
};

/** Profile › Notifications: the nearby alerts switch and the consent wording it records. */
export type NearbyAlertSettings = {
    enabled: boolean;
    wording_version: string;
    given_at: string | null;
    save: { url: string; method: 'put' };
    locations: { url: string; method: 'get' };
};
