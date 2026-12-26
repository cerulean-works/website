import type { SkyPost } from "../sky-text";
import { createRenderer, type Four, type Three } from "./renderer";
import { SIZES } from "./shaders";
import { cutType, setSheet } from "./typeset";
import { createWake } from "./wake";

/*
 * The homepage's opening sky, set entirely in the words of our posts. The rows
 * recede toward the horizon, and the theme's photograph gives them their light.
 */

/** Row height overhead and at the horizon, in CSS pixels. */
const OVERHEAD = 14;
const HORIZON = 8;
const OPENING_SECONDS = 4;
/** Most of the viewport's height over which the sky turns into the page. */
const SHORE = 0.6;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const readColor = (element: Element) =>
    getComputedStyle(element)
        .backgroundColor.match(/[\d.]+/g)!
        .slice(0, 3)
        .map((part) => Number(part) / 255) as Three;

const readNight = () =>
    document.documentElement.classList.contains("dark-theme") ? 1 : 0;

/** Safari has no device-pixel box, so round there as it does. */
const measure = (entry: ResizeObserverEntry) => {
    const exact = entry.devicePixelContentBoxSize?.[0];
    return {
        width:
            exact?.inlineSize ??
            Math.round(entry.contentRect.width * devicePixelRatio),
        height:
            exact?.blockSize ??
            Math.round(entry.contentRect.height * devicePixelRatio),
    };
};

export async function openSky(
    canvas: HTMLCanvasElement,
    hero: HTMLElement,
    body: HTMLElement,
    getPosts: () => Promise<SkyPost[]>
) {
    const renderer = createRenderer(canvas);
    if (!renderer) throw new Error("WebGL 2 is unavailable");
    const showPhotograph = () => {
        canvas.removeAttribute("data-ready");
        hero.setAttribute("data-photograph", "");
    };
    canvas.addEventListener("webglcontextlost", showPhotograph);
    const posts = await getPosts();
    const count = posts.flatMap((post) => post.sentences).length;
    if (!count) throw new Error("There are no words");
    // Every visit opens on a different passage, which then stays.
    const start = Math.floor(Math.random() * count);

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const headline = hero.querySelector("[data-headline]")!;
    const header = document.querySelector<HTMLElement>(".site-header");
    let ratio = 1;

    /** Physical pixels, so no letter is ever resampled. */
    let size = { width: 0, height: 0 };

    async function layOut() {
        const { width, height } = size;
        ratio = width / canvas.clientWidth;
        const heights = Array.from({ length: SIZES }, (_, i) =>
            Math.round(mix(OVERHEAD, HORIZON, i / (SIZES - 1)) * ratio)
        );
        const rows: number[] = [];
        for (let y = 0; y < height; y += heights[rows.at(-1)!]!) {
            // Distance shortens quickly at first, as it does overhead.
            const far = 1 - (1 - y / height) ** 1.6;
            rows.push(Math.min(SIZES - 1, Math.floor(far * SIZES)));
        }
        const type = await cutType(posts, heights);
        const sheet = setSheet(posts, start, type, width, rows);
        canvas.width = width;
        canvas.height = height;
        renderer!.setPage(type, sheet, rows);
    }

    const photographs = [
        ["uDay", hero.querySelector<HTMLImageElement>("[data-sky-day]")!],
        [
            "uNightSky",
            hero.querySelector<HTMLImageElement>("[data-sky-night]")!,
        ],
    ] as const;
    // The sky opens on this theme's photograph; the other follows.
    const loaded = [false, false];
    const load = async (night: number) => {
        const [name, image] = photographs[night]!;
        await image.decode();
        renderer.setPhotograph(name, image);
        loaded[night] = true;
    };
    const first = readNight();
    await load(first);
    load(1 - first).then(request, () => {});
    let night = first;
    const readTheme = () => (loaded[readNight()] ? readNight() : night);
    /** The part of the photograph that CSS shows, as an offset and a scale. */
    const getCover = (image: HTMLImageElement): Four => {
        const { clientWidth: width, clientHeight: height } = canvas;
        const fit = Math.max(
            width / image.naturalWidth,
            height / image.naturalHeight
        );
        const w = width / (image.naturalWidth * fit);
        const h = height / (image.naturalHeight * fit);
        const [x, y] = getComputedStyle(image)
            .objectPosition.split(" ")
            .map((part) => parseFloat(part) / 100) as [number, number];
        return [(1 - w) * x, (1 - h) * y, w, h];
    };

    let opening = 0;
    const ground = readColor(canvas.parentElement!);
    const wake = createWake(128, 80);
    wake.settle(0);
    const look = { x: 0, y: 0 };
    let hand: { x: number; y: number } | null = null;
    let time = 40;
    let before = 0;
    let frame = 0;
    let visible = true;

    function draw(now: number) {
        frame = 0;
        const delta = Math.min(0.05, (now - before) / 1000);
        before = now;
        const moving = !still.matches;
        const follow = (rate: number) =>
            moving ? 1 - Math.exp(-delta * rate) : 1;

        night = mix(night, readTheme(), follow(4));
        if (Math.abs(night - readTheme()) < 0.002) night = readTheme();

        if (moving) {
            time += delta;
            wake.settle(delta);
            // The view leans with the hand, and drifts a little without it.
            const leanX = hand ? hand.x * 2 - 1 : Math.sin(time * 0.11) * 0.5;
            const leanY = hand ? hand.y * 2 - 1 : Math.cos(time * 0.09) * 0.4;
            look.x = mix(look.x, leanX, follow(0.9));
            look.y = mix(look.y, leanY, follow(0.9));
            opening = Math.min(1, opening + delta / OPENING_SECONDS);
        }

        const lines = [...headline.querySelectorAll("h1 > span, nav > a")].map(
            (line) => {
                const range = document.createRange();
                range.selectNodeContents(line);
                return range.getBoundingClientRect();
            }
        );
        // Measured from the page, so scrolling does not move the clearing.
        const quiet = [
            Math.min(...lines.map((line) => line.left)),
            Math.min(...lines.map((line) => line.top)) + scrollY,
            Math.max(...lines.map((line) => line.right)),
            Math.max(...lines.map((line) => line.bottom)) + scrollY,
        ].map((side) => side * ratio) as [number, number, number, number];

        // The turn grows with the scroll, and always stops below the headline.
        const top = body.getBoundingClientRect().top * ratio;
        const begun = Math.min(1, Math.max(0, scrollY) / (innerHeight * 0.5));
        const reach =
            Math.min(canvas.height * SHORE, top + scrollY * ratio - quiet[3]) *
            (1 - (1 - begun) ** 3);

        renderer!.draw({
            time,
            night,
            look: [look.x, look.y],
            quiet,
            header: (header?.offsetHeight ?? 0) * ratio,
            opening: still.matches ? 1 : opening,
            ground,
            paper: readColor(body),
            shore: [top, Math.max(1, reach)],
            dayCover: getCover(photographs[0][1]),
            nightCover: getCover(photographs[1][1]),
            wake,
        });
        if (moving) request();
    }
    function request() {
        if (!frame && visible && !document.hidden)
            frame = requestAnimationFrame(draw);
    }

    let resizing = 0;
    const observer = new ResizeObserver(([entry]) => {
        const next = measure(entry!);
        if (next.width === size.width && next.height === size.height) return;
        size = next;
        clearTimeout(resizing);
        resizing = window.setTimeout(
            async () => {
                try {
                    await layOut();
                } catch (error) {
                    console.warn("The sky stayed still.", error);
                    showPhotograph();
                    return;
                }
                if (!canvas.hasAttribute("data-ready")) {
                    before = performance.now();
                    canvas.setAttribute("data-ready", "");
                }
                request();
            },
            canvas.hasAttribute("data-ready") ? 120 : 0
        );
    });
    try {
        observer.observe(canvas, { box: "device-pixel-content-box" });
    } catch {
        observer.observe(canvas);
    }

    /* A hand through the sky. Fingers scroll, so touch leaves it alone. */
    hero.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch" || still.matches) return;
        const next = {
            x: event.clientX / canvas.clientWidth,
            y: event.clientY / canvas.clientHeight,
        };
        wake.stroke(
            hand ?? next,
            next,
            canvas.clientWidth / canvas.clientHeight
        );
        hand = next;
        request();
    });
    hero.addEventListener("pointerleave", () => (hand = null));
    addEventListener("scroll", request, { passive: true });
    document.addEventListener("visibilitychange", request);
    still.addEventListener("change", request);
    new IntersectionObserver(([entry]) => {
        visible = entry!.isIntersecting;
        // The sky opens on arrival only, never on the way back up to it.
        if (!visible) opening = 1;
        request();
    }).observe(hero);
    new MutationObserver(request).observe(document.documentElement, {
        attributeFilter: ["class"],
    });
}
