import type { SkyPost } from "../sky-text";

/*
 * Where the pointer passes over a photograph, the picture is set in fine type
 * in its own colors, then heals back to the photograph.
 */

const LETTER = 7;
const ROW = 8;
const COLUMN = 5;
/** Radius of the pointer's touch, in CSS pixels. */
const REACH = 58;
const HEAL_SECONDS = 1.1;
/** The type stays mostly see-through, so the photograph is never interrupted. */
const STRENGTH = 0.28;
const FAMILY = '"Host Grotesk", Arial, sans-serif';

export function openTrail(
    image: HTMLImageElement,
    getPosts: () => Promise<SkyPost[]>
) {
    const frame = image.parentElement!;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const paint = canvas.getContext("2d")!;
    const type = document.createElement("canvas");
    const mask = document.createElement("canvas");
    const maskPaint = mask.getContext("2d")!;

    let warmth = new Float32Array();
    let grain = new Float32Array();
    let ready = false;
    let setting = false;
    let last: { x: number; y: number } | null = null;
    let before = 0;
    let running = 0;

    /** Set the whole photograph in type once; the trail only uncovers it. */
    async function set() {
        setting = true;
        const [posts] = await Promise.all([
            getPosts(),
            document.fonts.load(`500 ${LETTER}px ${FAMILY}`),
            image.decode(),
        ]);
        const post = posts.find(({ id }) => id === image.dataset.trail);
        const words = (post ? [post] : posts)
            .flatMap(({ sentences }) => sentences)
            .join(" ");
        const { clientWidth: width, clientHeight: height } = image;
        const ratio = devicePixelRatio;
        canvas.width = type.width = Math.round(width * ratio);
        canvas.height = type.height = Math.round(height * ratio);
        mask.width = Math.ceil(width / COLUMN);
        mask.height = Math.ceil(height / ROW);
        warmth = new Float32Array(mask.width * mask.height);
        grain = Float32Array.from(warmth, () => Math.random());

        // The photograph's colors, one for each place a letter can stand.
        const sample = document.createElement("canvas");
        sample.width = mask.width;
        sample.height = mask.height;
        const look = sample.getContext("2d", { willReadFrequently: true })!;
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        look.imageSmoothingQuality = "high";
        look.drawImage(
            image,
            (image.naturalWidth - side) / 2,
            (image.naturalHeight - side) / 2,
            side,
            side,
            0,
            0,
            mask.width,
            mask.height
        );
        const colors = look.getImageData(0, 0, mask.width, mask.height).data;

        const press = type.getContext("2d")!;
        press.scale(ratio, ratio);
        // A deeper shade of the photograph lies behind its letters.
        press.drawImage(sample, 0, 0, mask.width * COLUMN, mask.height * ROW);
        press.globalCompositeOperation = "multiply";
        press.fillStyle = "rgb(112 124 150)";
        press.fillRect(0, 0, width, height);
        press.globalCompositeOperation = "source-over";
        press.textBaseline = "alphabetic";
        let at = 0;
        for (let row = 0; row < mask.height; row++) {
            for (let x = 0; x < width; at++) {
                const letter = words[at % words.length]!;
                const cell = (row * mask.width + Math.floor(x / COLUMN)) * 4;
                const [r, g, b] = colors.subarray(cell, cell + 3);
                const light = (r! * 0.3 + g! * 0.59 + b! * 0.11) / 255;
                press.font = `${Math.round(340 + light * 150)} ${LETTER}px ${FAMILY}`;
                // Lifted a little, as thin strokes cover less than the photo did.
                press.fillStyle = `rgb(${[r!, g!, b!].map((c) => Math.min(255, c * 1.12 + 26)).join(" ")})`;
                press.fillText(letter, x, (row + 0.8) * ROW);
                x =
                    Math.round((x + press.measureText(letter).width) * ratio) /
                    ratio;
            }
        }
        frame.append(canvas);
        ready = true;
        setting = false;
    }

    function touch(x: number, y: number) {
        const columns = mask.width;
        const left = Math.max(0, Math.floor((x - REACH) / COLUMN));
        const right = Math.min(columns - 1, Math.ceil((x + REACH) / COLUMN));
        const top = Math.max(0, Math.floor((y - REACH) / ROW));
        const bottom = Math.min(mask.height - 1, Math.ceil((y + REACH) / ROW));
        for (let row = top; row <= bottom; row++)
            for (let column = left; column <= right; column++) {
                const away =
                    Math.hypot(
                        (column + 0.5) * COLUMN - x,
                        (row + 0.5) * ROW - y
                    ) / REACH;
                const cell = row * columns + column;
                warmth[cell] = Math.max(
                    warmth[cell]!,
                    Math.min(1.25, (1 - away) * 2.4)
                );
            }
    }

    function draw(now: number) {
        const delta = Math.min(0.05, (now - before) / 1000);
        before = now;
        const shown = maskPaint.createImageData(mask.width, mask.height);
        let warm = false;
        for (let i = 0; i < warmth.length; i++) {
            if (!warmth[i]) continue;
            // A little unevenness, so the edge is not a drawn circle.
            const alpha = (warmth[i]! - grain[i]! * 0.25) / 0.75;
            shown.data[i * 4 + 3] =
                255 * STRENGTH * Math.min(1, Math.max(0, alpha));
            warmth[i] = Math.max(0, warmth[i]! - delta / HEAL_SECONDS);
            warm = true;
        }
        maskPaint.putImageData(shown, 0, 0);
        const ratio = canvas.width / image.clientWidth;
        paint.globalCompositeOperation = "copy";
        paint.imageSmoothingQuality = "high";
        paint.drawImage(
            mask,
            0,
            0,
            mask.width * COLUMN * ratio,
            mask.height * ROW * ratio
        );
        paint.globalCompositeOperation = "source-in";
        paint.drawImage(type, 0, 0);
        running = warm ? requestAnimationFrame(draw) : 0;
    }

    frame.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (!ready) {
            if (!setting) set().catch(() => (setting = false));
            return;
        }
        const box = image.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        // Fill in between events, so a quick pass leaves no gaps.
        const from = last ?? { x, y };
        const steps = Math.ceil(Math.hypot(x - from.x, y - from.y) / 14) || 1;
        for (let i = 1; i <= steps; i++)
            touch(
                from.x + ((x - from.x) * i) / steps,
                from.y + ((y - from.y) * i) / steps
            );
        last = { x, y };
        if (!running) {
            before = performance.now();
            running = requestAnimationFrame(draw);
        }
    });
    frame.addEventListener("pointerenter", () => {
        if (!ready && !setting) set().catch(() => (setting = false));
    });
    frame.addEventListener("pointerleave", () => (last = null));
    new ResizeObserver(() => {
        // Set again at the new size on the next visit.
        ready = false;
        canvas.remove();
    }).observe(image);
}
