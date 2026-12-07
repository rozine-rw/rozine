import type { HeldPerk } from '@/types/perks';

/** The answer to a scan: the green screen to open, a choice between perks, or the refusal's code. */
export type ScanAnswer =
    | { kind: 'use'; url: string }
    | { kind: 'choose'; perks: HeldPerk['perk'][] }
    | { kind: 'refused'; reason: string };

/** The token in a Rozine counter code: the link `…/perk/{token}`, or the bare token. */
export function counterToken(text: string): string | null {
    const match = /(?:^|\/perk\/)([A-Za-z0-9]{32})(?:[/?#].*)?$/.exec(
        text.trim(),
    );

    return match === null ? null : match[1];
}

/** The phone's position now (PRK-R05 reads it only at the scan). Rejects with `denied`, `unavailable` or `unsupported`. */
export function readPosition(): Promise<{
    latitude: number;
    longitude: number;
    accuracy: number;
}> {
    return new Promise((resolve, reject) => {
        if (
            !('geolocation' in navigator) ||
            navigator.geolocation === undefined
        ) {
            reject(new Error('unsupported'));

            return;
        }

        navigator.geolocation.getCurrentPosition(
            ({ coords }) =>
                resolve({
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    accuracy: coords.accuracy,
                }),
            (error) =>
                reject(
                    new Error(
                        error.code === error.PERMISSION_DENIED
                            ? 'denied'
                            : 'unavailable',
                    ),
                ),
            { enableHighAccuracy: true, maximumAge: 0, timeout: 15_000 },
        );
    });
}

const xsrf = (): string | null => {
    const match = document.cookie
        .split('; ')
        .find((part) => part.startsWith('XSRF-TOKEN='));

    return match ? decodeURIComponent(match.slice('XSRF-TOKEN='.length)) : null;
};

/** Sends the scan and reads the server's answer. */
export async function sendScan(
    url: string,
    body: Record<string, unknown>,
): Promise<ScanAnswer> {
    const token = xsrf();
    const response = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(token === null ? {} : { 'X-XSRF-TOKEN': token }),
        },
        body: JSON.stringify(body),
    });
    const data = (await response.json().catch(() => ({}))) as {
        use?: { url: string };
        code?: string;
        data?: { perks?: HeldPerk['perk'][] };
        perks?: HeldPerk['perk'][];
    };

    if (response.ok && data.use !== undefined) {
        return { kind: 'use', url: data.use.url };
    }

    if (data.code === 'PERK_CHOOSE') {
        return { kind: 'choose', perks: data.data?.perks ?? data.perks ?? [] };
    }

    return { kind: 'refused', reason: data.code ?? 'other' };
}
