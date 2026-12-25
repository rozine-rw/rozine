import type { SearchEntry } from '@/components/admin/command-search/entries';
import { JOINING, SYNONYMS } from '@/components/admin/command-search/words';

/** Text as it is compared: plain lower-case words, with a number's thousands commas closed up. */
export function plain(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/gu, '')
        .replace(/[’']/gu, '')
        .replace(/(\d),(?=\d)/gu, '$1')
        .replace(/[^a-z0-9%.]+/gu, ' ')
        .replace(/\.(?!\d)/gu, ' ')
        .trim();
}

const wordsOf = (text: string): string[] =>
    plain(text)
        .split(' ')
        .filter((word) => word !== '');

/** The search's own words, without those that only join a question, unless it holds nothing else. */
export function searchWords(query: string): string[] {
    const all = wordsOf(query);
    const own = all.filter((word) => !JOINING.has(word));

    return own.length > 0 ? own : all;
}

type Field = { words: string[]; weight: number };

type Indexed = {
    entry: SearchEntry;
    fields: Field[];
    title: string;
    /** A setting's name before its qualifier: "platform fee" of "Platform fee · at disbursement". */
    name: string;
    /** The keywords, reference and value run together, for a reference typed with its dashes elsewhere. */
    joined: string;
};

export type Index = Indexed[];

/** A synonym's match, as a share of what the word itself would score. */
const SYNONYM_SHARE = 0.72;

/** What kind of thing an entry is moves it up a little when the words match equally well. */
const KIND_BOOST: Partial<Record<SearchEntry['kind'], number>> = {
    page: 2.2,
    business: 1.4,
    setting: 1.2,
    switch: 1.2,
    person: 1.2,
    tab: 0.8,
};

export function indexEntries(entries: readonly SearchEntry[]): Index {
    return entries.map((entry) => ({
        entry,
        fields: [
            { words: wordsOf(entry.title), weight: 10 },
            { words: wordsOf(entry.path.join(' ')), weight: 4.5 },
            {
                words: wordsOf(entry.keywords ?? ''),
                weight: entry.kind === 'page' ? 9.5 : 5,
            },
            {
                words: wordsOf(`${entry.value ?? ''} ${entry.meta ?? ''}`),
                weight: 5,
            },
            { words: wordsOf(entry.hint ?? ''), weight: 1.6 },
        ],
        title: plain(entry.title),
        name:
            entry.kind === 'setting' ? plain(entry.title.split(' · ')[0]) : '',
        joined: plain(
            `${entry.keywords ?? ''} ${entry.meta ?? ''} ${entry.value ?? ''}`,
        ).replaceAll(' ', ''),
    }));
}

const stem = (word: string): string =>
    word.length > 3 ? word.replace(/s$/u, '') : word;

/** How well one word of an entry answers a typed one, from 0 to 1. */
function wordHit(word: string, typed: string): number {
    if (word === typed) {
        return 1;
    }

    if (stem(word) === stem(typed)) {
        return 0.96;
    }

    if (word.startsWith(typed)) {
        return 0.8;
    }

    return typed.length > 3 && word.includes(typed) ? 0.45 : 0;
}

/** The best match for a typed word in an entry, and whether only its explanation holds it. */
function bestHit(
    item: Indexed,
    typed: string,
): { score: number; hint: boolean } {
    let score = 0;
    let field = -1;

    item.fields.forEach(({ words, weight }, at) => {
        for (const word of words) {
            const hit = wordHit(word, typed) * weight;

            if (hit > score) {
                score = hit;
                field = at;
            }
        }
    });

    for (const synonym of SYNONYMS[typed] ?? []) {
        for (const { words, weight } of item.fields) {
            for (const word of words) {
                const hit = wordHit(word, synonym) * weight * SYNONYM_SHARE;

                if (hit > score) {
                    score = hit;
                    field = 0;
                }
            }
        }
    }

    return { score, hint: field === item.fields.length - 1 };
}

export type Hit = {
    entry: SearchEntry;
    score: number;
    /** A word was found only in the explanation, so the result shows it. */
    viaHint: boolean;
};

/** Every entry holding all the words, best first. */
export function rank(
    index: Index,
    words: readonly string[],
    recent: ReadonlySet<string>,
): Hit[] {
    const phrase = words.join(' ');
    const joined = words.join('');
    const hits: Hit[] = [];

    if (words.length === 0) {
        return hits;
    }

    for (const item of index) {
        const { entry, title } = item;
        const found = words.map((word) => bestHit(item, word));
        let score: number;

        if (found.every((hit) => hit.score > 0)) {
            score =
                found.reduce((sum, hit) => sum + hit.score, 0) / words.length;
        } else if (
            joined.length > 4 &&
            /\d/u.test(joined) &&
            item.joined.includes(joined)
        ) {
            score = 14;
        } else if (entry.base !== undefined) {
            score = entry.base;
        } else {
            continue;
        }

        if (stem(title) === stem(phrase) || item.name === phrase) {
            score += 9;
        } else if (title.startsWith(phrase)) {
            score += 5;
        } else if (` ${title}`.includes(` ${phrase}`)) {
            score += 3;
        }

        score += KIND_BOOST[entry.kind] ?? 0;
        score += entry.boost ?? 0;

        if (
            entry.kind === 'page' &&
            words.length === 1 &&
            item.fields[2].words.includes(phrase)
        ) {
            score += 5;
        }

        if (recent.has(entry.id)) {
            score += 0.6;
        }

        hits.push({
            entry,
            score: score - title.length / 90,
            viaHint: found.some((hit) => hit.hint),
        });
    }

    return hits.sort((a, b) => b.score - a.score);
}

/** How many slips separate two words: a letter missing, added or wrong, or two swapped. */
function slips(typed: string, word: string): number {
    const rows: number[][] = [
        Array.from({ length: word.length + 1 }, (_, at) => at),
    ];

    for (let i = 1; i <= typed.length; i++) {
        rows[i] = [i];

        for (let j = 1; j <= word.length; j++) {
            rows[i][j] = Math.min(
                rows[i - 1][j] + 1,
                rows[i][j - 1] + 1,
                rows[i - 1][j - 1] + (typed[i - 1] === word[j - 1] ? 0 : 1),
            );

            if (
                i > 1 &&
                j > 1 &&
                typed[i - 1] === word[j - 2] &&
                typed[i - 2] === word[j - 1]
            ) {
                rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
            }
        }
    }

    return rows[typed.length][word.length];
}

/**
 * The words with each mistyped one put right, or null when none is close enough. A short word may be
 * one slip away and a long one two, and the first letter has to be right (as the server corrects names).
 */
export function correct(
    index: Index,
    words: readonly string[],
): string[] | null {
    const known = new Map<string, number>();

    for (const { fields } of index) {
        for (const { words: held, weight } of fields) {
            for (const word of held) {
                known.set(word, Math.max(known.get(word) ?? 0, weight));
            }
        }
    }

    const right = words.map((typed) => {
        if (
            typed.length < 4 ||
            /\d/u.test(typed) ||
            SYNONYMS[typed] !== undefined ||
            [...known.keys()].some((word) => wordHit(word, typed) > 0)
        ) {
            return typed;
        }

        const allowed = typed.length < 7 ? 1 : 2;
        let closest = typed;
        let least = allowed + 1;

        for (const [word, weight] of known) {
            if (
                word[0] !== typed[0] ||
                Math.abs(word.length - typed.length) > allowed
            ) {
                continue;
            }

            const distance = slips(typed, word);

            // Of equally close words, the one in a title or a page's own words wins.
            if (distance <= allowed && distance - weight / 100 < least) {
                least = distance - weight / 100;
                closest = word;
            }
        }

        return closest;
    });

    return right.every((word, at) => word === words[at]) ? null : right;
}

/** A text cut into runs, with those that start with a searched word marked. */
export function highlight(
    text: string,
    words: readonly string[],
): { text: string; hit: boolean }[] {
    const sought = words
        .flatMap((word) => [word, ...(SYNONYMS[word] ?? [])])
        .filter((word) => word.length > 1 || words.length === 1)
        .sort((a, b) => b.length - a.length)
        .map((word) => word.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&'));

    if (sought.length === 0) {
        return [{ text, hit: false }];
    }

    const runs: { text: string; hit: boolean }[] = [];
    let from = 0;

    for (const match of text.matchAll(
        new RegExp(`(?<![\\p{L}\\p{N}])(?:${sought.join('|')})`, 'giu'),
    )) {
        if (match.index > from) {
            runs.push({ text: text.slice(from, match.index), hit: false });
        }

        runs.push({ text: match[0], hit: true });
        from = match.index + match[0].length;
    }

    if (from < text.length) {
        runs.push({ text: text.slice(from), hit: false });
    }

    return runs;
}
