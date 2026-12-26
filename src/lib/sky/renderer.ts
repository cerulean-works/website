import { COVER, PRESS } from "./shaders";
import type { Sheet, Type } from "./typeset";

export type Three = [number, number, number];
export type Four = [number, number, number, number];

export interface Frame {
    time: number;
    night: number;
    look: [number, number];
    quiet: Four;
    /** Height of the navigation, in device pixels. */
    header: number;
    /** How far the sky has settled in, from 0 to 1. */
    opening: number;
    ground: Three;
    /** The page's color, where it begins, and the height over which the sky turns into it. */
    paper: Three;
    shore: [number, number];
    dayCover: Four;
    nightCover: Four;
    /** Heat in red, push in green and blue around the middle value. */
    wake: { data: Uint8Array; columns: number; rows: number };
}

export function createRenderer(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        powerPreference: "high-performance",
    });
    if (!gl) return null;

    const program = gl.createProgram();
    for (const [kind, source] of [
        [gl.VERTEX_SHADER, COVER],
        [gl.FRAGMENT_SHADER, PRESS],
    ] as const) {
        const shader = gl.createShader(kind)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
            throw new Error(gl.getShaderInfoLog(shader) ?? "Shader error");
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program) ?? "Link error");
    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    const places = new Map<string, WebGLUniformLocation | null>();
    const place = (name: string) => {
        if (!places.has(name))
            places.set(name, gl.getUniformLocation(program, name));
        return places.get(name)!;
    };
    const send = (name: string, value: number | readonly number[]) => {
        const at = place(name);
        if (typeof value === "number") gl.uniform1f(at, value);
        else if (value.length === 2) gl.uniform2fv(at, value);
        else if (value.length === 3) gl.uniform3fv(at, value);
        else gl.uniform4fv(at, value);
    };

    /** Each texture keeps its own unit. */
    const UNITS = [
        "uMap",
        "uRows",
        "uAtlas",
        "uWake",
        "uDay",
        "uNightSky",
    ] as const;
    UNITS.forEach((name, unit) => gl.uniform1i(place(name), unit));
    const texture = (name: (typeof UNITS)[number], smooth: boolean) => {
        const target = gl.TEXTURE_2D;
        const filter = smooth ? gl.LINEAR : gl.NEAREST;
        const made = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + UNITS.indexOf(name));
        gl.bindTexture(target, made);
        gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(target, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(target, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return made;
    };
    texture("uWake", true);
    let page: { textures: WebGLTexture[]; type: Type } | null = null;

    return {
        maxTexture: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
        setPhotograph(name: "uDay" | "uNightSky", image: HTMLImageElement) {
            texture(name, true);
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                image
            );
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_MIN_FILTER,
                gl.LINEAR_MIPMAP_LINEAR
            );
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_S,
                gl.MIRRORED_REPEAT
            );
            gl.texParameteri(
                gl.TEXTURE_2D,
                gl.TEXTURE_WRAP_T,
                gl.MIRRORED_REPEAT
            );
            gl.generateMipmap(gl.TEXTURE_2D);
        },
        setPage(type: Type, sheet: Sheet, rows: number[]) {
            page?.textures.forEach((image) => gl.deleteTexture(image));
            const map = texture("uMap", false);
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA16UI,
                canvas.width,
                rows.length,
                0,
                gl.RGBA_INTEGER,
                gl.UNSIGNED_SHORT,
                sheet
            );
            // Which row, how far into it, and in what size, for each pixel down.
            const lines = new Uint16Array(canvas.height * 4);
            for (let row = 0, y = 0; y < canvas.height; row++) {
                const size = rows[row]!;
                const { row: tall } = type.sizes[size]!;
                for (let at = 0; at < tall && y < canvas.height; at++, y++)
                    lines.set([row, at, size], y * 4);
            }
            const ladder = texture("uRows", false);
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA16UI,
                canvas.height,
                1,
                0,
                gl.RGBA_INTEGER,
                gl.UNSIGNED_SHORT,
                lines
            );
            gl.uniform4fv(
                place("uSizes"),
                type.sizes.flatMap(({ row, cell, top }) => [row, cell, top, 0])
            );
            const atlas = texture("uAtlas", false);
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                type.atlas
            );
            page = { textures: [map, ladder, atlas], type };
        },
        draw(frame: Frame) {
            if (!page) return;
            const { wake } = frame;
            gl.activeTexture(gl.TEXTURE0 + UNITS.indexOf("uWake"));
            gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGBA,
                wake.columns,
                wake.rows,
                0,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                wake.data
            );
            gl.viewport(0, 0, canvas.width, canvas.height);
            send("uSize", [canvas.width, canvas.height]);
            send("uLook", frame.look);
            send("uColumns", page.type.columns);
            send("uTime", frame.time);
            send("uNight", frame.night);
            send("uDayCover", frame.dayCover);
            send("uNightCover", frame.nightCover);
            send("uQuiet", frame.quiet);
            send("uHeader", frame.header);
            send("uOpening", frame.opening);
            send("uGround", frame.ground);
            send("uPaper", frame.paper);
            send("uShore", frame.shore);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        },
    };
}
