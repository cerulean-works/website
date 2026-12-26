import type { SkyPost } from "../sky-text";

/*
 * Sets the posts as pages of justified Host Grotesk that fill the screen. The
 * type never moves: the renderer only decides how heavily each letter is set.
 */

/** Per device pixel and row: glyph, pixel within it, its center x, word. */
export type Sheet = Uint16Array;

export interface Size {
    /** Height of a row, and width of a letter's place in the atlas. */
    row: number;
    cell: number;
    /** Where this size starts in the atlas. */
    top: number;
    advances: Map<string, number>;
}

export interface Type {
    sizes: Size[];
    glyphs: Map<string, number>;
    /** Light, regular, and medium drawings of every letter, in red, green, and blue. */
    atlas: HTMLCanvasElement;
    columns: number;
}

const FAMILY = '"Host Grotesk", Arial, sans-serif';
const WEIGHTS = [
    { weight: 380, channel: "#f00" },
    { weight: 430, channel: "#0f0" },
    { weight: 490, channel: "#00f" },
];
const COLUMNS = 16;
const fontSize = (row: number) => row * 0.84;
/** Small type on a dark ground needs air between its letters, in ems. */
const TRACKING = 0.035;

/** Draw every letter once at each row height, given in device pixels. */
export async function cutType(
    posts: SkyPost[],
    rowHeights: number[]
): Promise<Type> {
    // Arial takes over if the web font cannot load.
    await Promise.allSettled(
        WEIGHTS.map(({ weight }) =>
            document.fonts.load(`${weight} 16px ${FAMILY}`)
        )
    );
    const letters = [
        " ",
        ...new Set(
            posts
                .flatMap((post) => [...post.sentences.join("")])
                .filter((letter) => letter !== " ")
        ),
    ];
    const glyphs = new Map(letters.map((letter, i) => [letter, i]));
    const lines = Math.ceil(letters.length / COLUMNS);
    const atlas = document.createElement("canvas");
    const draw = atlas.getContext("2d")!;
    let top = 0;
    const sizes = rowHeights.map((row): Size => {
        // Spaced for the heaviest drawing, so no letter crowds the next.
        draw.font = `${WEIGHTS.at(-1)!.weight} ${fontSize(row)}px ${FAMILY}`;
        const advances = new Map(
            letters.map((letter) => [
                letter,
                Math.round(
                    draw.measureText(letter).width + fontSize(row) * TRACKING
                ),
            ])
        );
        const size = {
            row,
            cell: Math.max(...advances.values()) + 2,
            top,
            advances,
        };
        top += row * lines;
        return size;
    });
    atlas.width = Math.max(...sizes.map(({ cell }) => cell)) * COLUMNS;
    atlas.height = top;
    // Opaque, or the upload would divide faint edges by their alpha and fatten them.
    draw.fillStyle = "black";
    draw.fillRect(0, 0, atlas.width, atlas.height);
    draw.globalCompositeOperation = "lighter";
    for (const size of sizes) {
        for (const { weight, channel } of WEIGHTS) {
            draw.font = `${weight} ${fontSize(size.row)}px ${FAMILY}`;
            draw.fillStyle = channel;
            for (const [letter, index] of glyphs) {
                const advance = size.advances.get(letter)!;
                const x = (index % COLUMNS) * size.cell;
                const y = size.top + Math.floor(index / COLUMNS) * size.row;
                draw.save();
                draw.beginPath();
                draw.rect(x, y, advance, size.row);
                draw.clip();
                // Whole pixels only: a letter between two pixels looks soft.
                const inset = (advance - draw.measureText(letter).width) / 2;
                draw.fillText(
                    letter,
                    x + Math.round(inset),
                    y + Math.round(size.row * 0.77)
                );
                draw.restore();
            }
        }
    }
    return { sizes, glyphs, atlas, columns: COLUMNS };
}

/** Fill a page with the posts, from sentence `start` on, over and over. */
export function setSheet(
    posts: SkyPost[],
    start: number,
    type: Type,
    width: number,
    /** The size each row is set in, from the top. */
    rows: number[]
): Sheet {
    const map = new Uint16Array(width * rows.length * 4);
    const words = posts
        .flatMap((post) => post.sentences)
        .map((sentence) => sentence.split(" "));
    let sentence = start;
    let word = 0;

    rows.forEach((index, row) => {
        const { advances } = type.sizes[index]!;
        const space = advances.get(" ")!;
        const line: { text: string; width: number }[] = [];
        let filled = 0;
        while (true) {
            const text = words[sentence % words.length]![word]!;
            let length = 0;
            for (const letter of text) length += advances.get(letter)!;
            if (line.length && filled + line.length * space + length > width)
                break;
            line.push({ text, width: length });
            filled += length;
            if (++word === words[sentence % words.length]!.length) {
                word = 0;
                sentence++;
            }
        }
        const gap = (width - filled) / Math.max(1, line.length - 1);
        let pen = 0;
        for (const { text, width: length } of line) {
            let x = Math.round(pen);
            const put = (glyph: number, advance: number) => {
                const center = x + (advance >> 1);
                for (let at = 0; at < advance && x < width; at++, x++) {
                    const cell = (row * width + x) * 4;
                    map[cell] = glyph;
                    map[cell + 1] = at;
                    map[cell + 2] = center;
                }
            };
            for (const letter of text)
                put(type.glyphs.get(letter)!, advances.get(letter)!);
            pen += length + gap;
            // A space's glyph has no ink; long gaps stay inside its place.
            while (x < Math.min(width, Math.round(pen)))
                put(0, Math.min(space, Math.round(pen) - x));
        }
    });
    return map;
}
