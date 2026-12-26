import { useEffect } from 'react';

const PREFIX = '#find-';

/** How often, and how many times, the row is looked for while the page settles. */
const EVERY_MS = 60;
const TRIES = 30;

/** The share of the window's height past which a row no longer fits in its middle. */
const TALL = 0.7;

/** How long the row stays marked. */
const MARKED_MS = 2800;

/**
 * Scrolls a row into view. Where the page's content scrolls inside a fixed frame, only the content
 * moves: the browser would also scroll the frame and the window, pushing the menu out of sight.
 */
function show(row: HTMLElement): void {
    const main = row.closest('main');
    const frame: [Element, number][] = [];

    if (main !== null && getComputedStyle(main).overflowY === 'auto') {
        for (let at = main.parentElement; at !== null; at = at.parentElement) {
            frame.push([at, at.scrollTop]);
        }
    }

    // One taller than the window is shown from its heading, not from its middle.
    row.scrollIntoView({
        block:
            row.offsetHeight > window.innerHeight * TALL ? 'start' : 'center',
    });
    frame.forEach(([element, top]) => (element.scrollTop = top));
}

/**
 * Lands on the row a console search result names (`#find-{key}`): the first element whose
 * `data-find` is that key is scrolled to and marked for a moment. The first look waits for the
 * visit's own scroll reset, and later ones for rows that arrive after the page does.
 */
export function useFindAnchor(): void {
    useEffect(() => {
        if (!window.location.hash.startsWith(PREFIX)) {
            return;
        }

        const key = decodeURIComponent(
            window.location.hash.slice(PREFIX.length),
        );
        let tries = 0;
        let timer: ReturnType<typeof setTimeout>;
        const look = () => {
            const row = [
                ...document.querySelectorAll<HTMLElement>('[data-find]'),
            ].find((element) => element.dataset.find === key);

            if (row === undefined) {
                tries += 1;

                if (tries < TRIES) {
                    timer = setTimeout(look, EVERY_MS);
                }

                return;
            }

            show(row);
            row.dataset.found = '';
            timer = setTimeout(() => delete row.dataset.found, MARKED_MS);
        };

        timer = setTimeout(look, EVERY_MS);

        return () => clearTimeout(timer);
    }, []);
}
