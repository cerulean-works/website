/*
 * Sets a paragraph's words alight one after another, in reading order, so light
 * seems to pass across the lines as they are laid out on this screen.
 */

/** From one line's first word to the next line's, and across one full line. */
const LINE_MS = 190;
const ACROSS_MS = 620;

export function settle(paragraph: HTMLElement) {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    const texts: Text[] = [];
    while (walker.nextNode()) texts.push(walker.currentNode as Text);

    const words: HTMLElement[] = [];
    for (const text of texts) {
        // A link lights up whole, so its underline never breaks.
        const link = text.parentElement!.closest("a");
        if (link) {
            link.classList.add("settling-word");
            words.push(link);
            continue;
        }
        // Spaces stay outside the words, so lines still break and justify as before.
        const parts = text.data.split(/(\s+)/).map((part) => {
            if (!part.trim()) return part;
            const word = document.createElement("span");
            word.className = "settling-word";
            word.textContent = part;
            words.push(word);
            return word;
        });
        text.replaceWith(...parts);
    }

    const box = paragraph.getBoundingClientRect();
    const places = words.map((word) => word.getBoundingClientRect());
    let line = -1;
    let bottom = -Infinity;
    words.forEach((word, i) => {
        const { left, top, bottom: end } = places[i]!;
        if (top + (end - top) / 2 > bottom) {
            line++;
            bottom = end;
        }
        const across = (left - box.left) / box.width;
        word.style.animationDelay = `${line * LINE_MS + across * ACROSS_MS}ms`;
    });
}
