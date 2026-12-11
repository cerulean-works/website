/**
 * Shared types and formatting for blog charts. Series take one of five
 * validated categorical slots, in a fixed order, plus a mark shape so that
 * identity never rests on color alone.
 */
export type ChartColor = 1 | 2 | 3 | 4 | 5;
export type ChartShape = "dot" | "ring" | "square" | "diamond" | "triangle";

export interface ChartSeries {
    key: string;
    label: string;
    color: ChartColor;
    shape?: ChartShape;
    /** Line charts only: draw the line dashed. */
    dashed?: boolean;
    /** Line charts only: draw the line heavier, to single out one series. */
    bold?: boolean;
    /**
     * A CSS color that replaces the slot hue, for a sequential ramp (such as
     * learning rates from low to high) or a muted reference series.
     */
    tone?: string;
}

/** Inline style for a series whose color is a tone rather than a slot. */
export function seriesStyle(series: Pick<ChartSeries, "tone">) {
    return series.tone ? { "--chart-color": series.tone } : undefined;
}

/**
 * A sequential ramp of slot 1 toward the surface: step 0 of n is the lightest,
 * step n − 1 the full hue. Used for ordered series such as a learning-rate sweep.
 */
export function rampTone(step: number, count: number) {
    const share = count <= 1 ? 100 : Math.round(35 + (65 * step) / (count - 1));
    return `color-mix(in srgb, var(--chart-1) ${share}%, var(--chart-surface))`;
}

/** The muted reference hue, for a baseline drawn behind the series of interest. */
export const MUTED_TONE = "var(--c-muted)";

/**
 * "percent" for shares, "sci" for scientific notation (values spanning
 * decades, such as sharpness), or the number of decimals to show.
 */
export type ChartFormat = "percent" | "sci" | number;

export function formatValue(value: number, format: ChartFormat) {
    if (format === "sci") return formatSci(value, 3);
    if (format !== "percent") return formatNumber(value, format);
    const percent = value * 100;
    if (percent === 0 || percent === 100) return `${percent}%`;
    return `${percent.toFixed(percent < 1 ? 2 : 1)}%`;
}

export function formatTick(tick: number, format: ChartFormat) {
    if (format === "percent") return `${Math.round(tick * 100)}%`;
    if (format === "sci") return formatSci(tick, 2);
    return formatNumber(tick, Math.min(format, decimals(tick)));
}

/** Uses a true minus sign and thousands separators. */
function formatNumber(value: number, digits: number) {
    return value
        .toLocaleString("en-US", {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
        })
        .replace("-", "−");
}

/** "1.08e−3": significant digits, trailing zeros dropped, true minus signs. */
function formatSci(value: number, digits: number) {
    if (value === 0) return "0";
    const [mantissa, exponent] = value.toExponential(digits - 1).split("e");
    const trimmed = mantissa.includes(".")
        ? mantissa.replace(/0+$/, "").replace(/\.$/, "")
        : mantissa;
    const power = Number(exponent);
    const text = power === 0 ? trimmed : `${trimmed}e${power}`;
    return text.replaceAll("-", "−");
}

function decimals(value: number) {
    const [, fraction = ""] = String(value).split(".");
    return fraction.length;
}

/** Maps a value onto 0–100 within the domain, clamped. */
export function scale([min, max]: [number, number]) {
    return (value: number) =>
        ((Math.min(Math.max(value, min), max) - min) / (max - min)) * 100;
}

export const percentOf = (domain: [number, number]) => {
    const toScale = scale(domain);
    return (value: number) => `${toScale(value).toFixed(2)}%`;
};

export function markClasses(series: ChartSeries) {
    return [
        "chart-mark",
        `chart-${series.shape ?? "dot"}`,
        `chart-c${series.color}`,
    ];
}

/** Maps a value onto 0–100 within the domain on a log10 axis, clamped. */
export function logScale([min, max]: [number, number]) {
    const toScale = scale([Math.log10(min), Math.log10(max)]);
    return (value: number) => toScale(Math.log10(Math.max(value, min)));
}

/** Evenly spaced round ticks covering [min, max]. */
export function niceTicks(min: number, max: number, count = 5) {
    const span = max - min || Math.abs(max) || 1;
    const raw = span / count;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10]
        .map((f) => f * power)
        .find((s) => s >= raw)!;
    const first = Math.floor(min / step) * step;
    const last = Math.ceil(max / step) * step;
    const ticks: number[] = [];
    for (let t = first; t <= last + step / 2; t += step)
        ticks.push(Number(t.toPrecision(12)));
    return { domain: [first, last] as [number, number], ticks };
}

/** Ticks at 1, 2 and 5 × each power of ten inside [min, max] for a log axis. */
export function logTicks(min: number, max: number) {
    const low = Math.floor(Math.log10(min));
    const high = Math.ceil(Math.log10(max));
    const decades = high - low;
    const factors =
        decades <= 1 ? [1, 2, 3, 5] : decades <= 2 ? [1, 2, 5] : [1];
    const ticks: number[] = [];
    for (let p = low; p <= high; p++) {
        for (const f of factors) {
            const t = Number((f * 10 ** p).toPrecision(6));
            if (t >= min && t <= max) ticks.push(t);
        }
    }
    return ticks;
}

/** A log domain padded a little past the data so lines do not touch the edges. */
export function logDomain(values: number[]): [number, number] {
    const positive = values.filter((v) => v > 0);
    const lo = Math.min(...positive);
    const hi = Math.max(...positive);
    const pad = (Math.log10(hi) - Math.log10(lo)) * 0.06 || 0.1;
    return [10 ** (Math.log10(lo) - pad), 10 ** (Math.log10(hi) + pad)];
}
