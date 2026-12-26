/** What the pointer leaves behind in the sky: warmth that heals, and a push. */
export function createWake(columns: number, rows: number) {
    const heat = new Float32Array(columns * rows);
    const pushX = new Float32Array(columns * rows);
    const pushY = new Float32Array(columns * rows);
    const data = new Uint8Array(columns * rows * 4);

    return {
        columns,
        rows,
        data,
        /** From one point to the next, in shares of the sky's width and height. */
        stroke(
            from: { x: number; y: number },
            to: { x: number; y: number },
            aspect: number
        ) {
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const steps = Math.ceil(Math.hypot(dx * aspect, dy) / 0.02) || 1;
            const reach = 0.085;
            for (let step = 1; step <= steps; step++) {
                const x = from.x + (dx * step) / steps;
                const y = from.y + (dy * step) / steps;
                const top = Math.max(0, Math.floor((y - reach * 2) * rows));
                const bottom = Math.min(
                    rows - 1,
                    Math.ceil((y + reach * 2) * rows)
                );
                const wide = (reach * 2) / aspect;
                const left = Math.max(0, Math.floor((x - wide) * columns));
                const right = Math.min(
                    columns - 1,
                    Math.ceil((x + wide) * columns)
                );
                for (let row = top; row <= bottom; row++)
                    for (let column = left; column <= right; column++) {
                        const away =
                            Math.hypot(
                                ((column + 0.5) / columns - x) * aspect,
                                (row + 0.5) / rows - y
                            ) / reach;
                        const near = Math.exp(-away * away * 1.6);
                        const at = row * columns + column;
                        // The air is dense: it warms and gives way only gradually.
                        heat[at]! += Math.max(0, near - heat[at]!) * 0.3;
                        // The light trails after the hand.
                        const hold = near * 0.3;
                        pushX[at] = Math.max(
                            -0.22,
                            Math.min(0.22, pushX[at]! + dx * 2 * hold)
                        );
                        pushY[at] = Math.max(
                            -0.22,
                            Math.min(0.22, pushY[at]! + dy * 2 * hold)
                        );
                    }
            }
        },
        settle(delta: number) {
            const cool = Math.exp(-delta * 0.95);
            const rest = Math.exp(-delta * 1.5);
            for (let i = 0; i < heat.length; i++) {
                heat[i]! *= cool;
                pushX[i]! *= rest;
                pushY[i]! *= rest;
                data[i * 4] = Math.max(0, heat[i]! - 0.12) * 255;
                data[i * 4 + 1] = (pushX[i]! + 0.5) * 255;
                data[i * 4 + 2] = (pushY[i]! + 0.5) * 255;
            }
        },
    };
}
