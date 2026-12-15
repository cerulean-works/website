/**
 * Shared pieces for the learning-rate sweep charts: phase windows, a ramp of
 * series from low to high LR with the best one singled out, and axes fitted
 * to the data.
 */
import type { LineSeries } from "../charts/LineChart.astro";
import { logDomain, logTicks, niceTicks, rampTone } from "../charts/chart";
import { formatLr, type Window } from "./data";

export const PROXY_STEPS = 11440;
export const MAIN_STEPS = 2860;

const WINDOWS: Record<Window, [number, number]> = {
    early: [0.02, 0.2],
    stable: [0.3, 0.9],
    decay: [0.9, 1],
};

export function windowBand(window: Window, steps: number) {
    const [from, to] = WINDOWS[window];
    return { from: from * steps, to: to * steps, label: `${window} window` };
}

export function stepTicks(steps: number) {
    const { ticks } = niceTicks(0, steps, 6);
    return ticks.filter((tick) => tick <= steps);
}

/** One line per LR: a light-to-dark ramp, with the lowest-loss LR bold in slot 2. */
export function sweepSeries(
    lrs: number[],
    loss: number[],
    best: number,
    lines: (number | null)[][]
): LineSeries[] {
    const others = lrs.filter((lr) => lr !== best);
    return lrs.map((lr, index) => {
        const isBest = lr === best;
        return {
            key: String(lr),
            label: `${formatLr(lr)}${isBest ? " ★" : ""} (${loss[index].toFixed(3)})`,
            color: isBest ? 2 : 1,
            tone: isBest
                ? undefined
                : rampTone(others.indexOf(lr), others.length),
            bold: isBest,
            values: lines[index],
        };
    });
}

/** A y domain and ticks that fit every line, linear or log. */
export function fitAxis(lines: (number | null)[][], log = false) {
    const values = lines
        .flat()
        .filter((v): v is number => v !== null && Number.isFinite(v));
    if (log) {
        const domain = logDomain(values);
        return { domain, ticks: logTicks(...domain) };
    }
    const { domain, ticks } = niceTicks(
        Math.min(...values),
        Math.max(...values),
        5
    );
    return { domain, ticks };
}
