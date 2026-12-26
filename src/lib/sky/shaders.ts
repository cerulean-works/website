export const COVER = `#version 300 es
void main() {
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.;
    gl_Position = vec4(corner, 0., 1.);
}`;

/** Rows shrink toward the horizon in this many steps. */
export const SIZES = 8;

/** The whole sky in type. The photograph is only its light, color, and depth. */
export const PRESS = `#version 300 es
precision highp float;
precision highp int;
precision highp usampler2D;
uniform usampler2D uMap; // glyph, pixel within it, center
uniform usampler2D uRows; // per pixel down: row, pixel within it, size
uniform sampler2D uAtlas, uWake, uDay, uNightSky;
uniform vec4 uSizes[${SIZES}]; // row height, letter cell, top in the atlas
uniform vec2 uSize, uLook;
uniform float uColumns, uTime, uNight, uHeader;
uniform vec4 uDayCover, uNightCover; // offset, scale
uniform vec4 uQuiet; // left, top, right, bottom of the headline
uniform float uOpening; // how far the sky has settled in, 0 to 1
uniform vec3 uGround; // what the sky is before it settles in
uniform vec3 uPaper; // the page below the sky
uniform vec2 uShore; // where the page begins, and how far above it the sky turns
out vec4 color;

float speck(vec2 p) { return fract(sin(dot(p, vec2(311.7, 127.1))) * 43758.5453); }
float wave(float x) {
    float i = floor(x), f = fract(x);
    return mix(speck(vec2(i, 7.)), speck(vec2(i + 1., 7.)), f * f * (3. - 2. * f));
}
float luma(vec3 c) { return dot(c, vec3(.3, .59, .11)); }

vec3 photograph(vec2 at, float lod) {
    vec3 day = uNight < 1. ? textureLod(uDay, uDayCover.xy + at * uDayCover.zw, lod).rgb : vec3(0);
    vec3 night = uNight > 0. ? textureLod(uNightSky, uNightCover.xy + at * uNightCover.zw, lod).rgb : vec3(0);
    return mix(day, night, uNight);
}

/** Position across the aurora's rays, which lean down to the right. */
float across(vec2 at) { return at.x * uSize.x / uSize.y - at.y * .55; }

/** Where the light seen at a point has come from. */
vec2 blown(vec2 at) {
    float near = smoothstep(.02, .4, luma(photograph(at, 6.)));
    // Bright light hangs closer than the sky behind it, so it moves further.
    at -= uLook * mix(.004, .03, near);
    vec4 wake = texture(uWake, at);
    float q = across(at);
    float sway = (wave(q * 3.1 + uTime * .16) - .5) * .038
        + (wave(q * 8. - uTime * .27 + at.y) - .5) * .012;
    float lift = (wave(q * 5. + uTime * .2) - .5) * .052;
    return at - vec2(sway, lift) * near * mix(.5, 1., uNight) - (wake.gb - .5) * .18;
}

/** How far the opening has brought in a point: top first, on a slow curve. */
float arrived(vec2 at) {
    float order = at.y * .75 + (wave(at.x * 2.4 + 3.) - .5) * .16;
    float t = clamp((uOpening * 1.77 - order) / .94, 0., 1.);
    return t * t * (3. - 2. * t);
}

vec3 glyph(uvec4 cell, uvec4 line, vec4 size) {
    vec2 letter = vec2(float(cell.r % uint(uColumns)) * size.y + float(cell.g),
        size.z + floor(float(cell.r) / uColumns) * size.x + float(line.g));
    return texelFetch(uAtlas, ivec2(letter), 0).rgb;
}

void main() {
    vec2 pixel = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
    uvec4 line = texelFetch(uRows, ivec2(int(pixel.y), 0), 0);
    vec4 size = uSizes[line.b];

    uvec4 cell = texelFetch(uMap, ivec2(int(pixel.x), int(line.r)), 0);
    float center = float(cell.b) + .5;

    vec2 at = vec2(center, pixel.y - float(line.g) + size.x * .5);
    vec2 place = at / uSize;
    // The sky settles in from the top, every line overlapping many others.
    float shownYet = arrived(place);
    vec2 from = blown(place) + vec2(0., (1. - shownYet) * .045);
    // Stars and cirrus threads need the fine picture, their glow the coarse one.
    vec3 fine = photograph(from, 2.6);
    vec3 air = photograph(from, 5.6);
    float q = across(place);
    float ray = wave(q * 13. + uTime * .42) * .6 + wave(q * 4.3 - uTime * .23) * .7;
    float gain = mix(1., .7 + ray * .85, uNight);
    fine *= gain;
    air *= gain;

    float touched = min(texture(uWake, place).r * .9, 1.);

    vec2 beyond = max(uQuiet.xy - at, at - uQuiet.zw);
    float quiet = smoothstep(0., 90. * uSize.y / 1000., max(beyond.x, beyond.y));
    // Overhead the day is as deep as the night, so the navigation stands clear.
    float below = smoothstep(uHeader * .8, uHeader * 2.2, at.y);
    quiet *= mix(.25, 1., below);
    float dusk = mix(mix(.16, 1., smoothstep(uHeader * .6, uSize.y * .42, at.y)), 1., uNight);

    // Contrast around the local air is what gives the light its folds.
    vec3 lit = max(fine + (fine - air) * 1.1, 0.);
    float light = luma(lit) * mix(1.08, 1.5, uNight);
    // Night highlights roll off, so the aurora glows and never clips.
    light = mix(light, light / (1. + max(light - .3, 0.) * .9), uNight);
    light = light * mix(.35, 1., quiet) * dusk + touched * .3 * quiet;

    vec3 drawn = glyph(cell, line, size);

    // Full color carries the photograph's tint; weight and strength its light.
    vec3 hue = lit / max(max(lit.r, max(lit.g, lit.b)), .02);
    float strength = smoothstep(.015, .5, light);
    // The aurora stays periwinkle, the logo's own blue; only sunlight goes white.
    float bleach = smoothstep(.4, .95, light) * mix(.95, .3, uNight);
    vec3 ink = mix(hue, vec3(1), bleach) * mix(.2, 1., strength);
    float weight = light > .56 ? drawn.b : light > .26 ? drawn.g : drawn.r;
    float shown = smoothstep(.012, .09, light + touched * .2);

    // The air behind the letters: smooth, dark, and only as bright as its light.
    vec2 toward = vec2(from.x, pixel.y / uSize.y + from.y - place.y);
    vec3 depth = photograph(toward, 6.5);
    // Daylight shade is blue sky, never gray.
    vec3 shade = mix(depth, vec3(.16, .42, .86) * (luma(depth) * .95 + .04), .72);
    depth = mix(shade * .95, depth * .66, uNight);
    // The same dusk, but smooth between rows.
    depth *= mix(mix(.22, 1., smoothstep(0., uSize.y * .45, pixel.y)), 1., uNight);
    // Bright folds also light the air between the letters, softly. Under the sun it
    // stays a clear blue, so white letters always read against it.
    vec3 glow = mix(vec3(.2, .34, .5) * luma(air), fine, uNight);
    depth = min(depth, mix(vec3(.17, .4, .8), vec3(1), uNight));
    depth += glow * smoothstep(.25, .9, light) * mix(.5, .28, uNight);
    // Type melts into the sun: its glow is smooth, so no letter ever flips.
    float sun = smoothstep(.8, 1., luma(photograph(toward, 6.))) * (1. - uNight);
    depth = mix(depth, vec3(.97, .985, 1), sun);
    ink = mix(ink, vec3(.6, .75, .97), smoothstep(.55, 1., sun));
    vec3 page = mix(depth, ink, weight * shown);
    page = mix(uGround, page, arrived(pixel / uSize));

    // Scrolling turns the sky into the page: every letter takes the page's color
    // in its own time, then the air between them follows.
    // The edge wanders and the brightest light goes last, so it is never a straight fade.
    float last = mix(.62, 1.25, wave(place.x * 2.6 + 11.) * .65 + wave(place.x * 7. + 4.) * .35)
        + smoothstep(.1, .8, luma(photograph(toward, 6.5))) * mix(.35, .9, uNight);
    float own = speck(vec2(center, float(line.r))) * .2;
    float turned = 1. - smoothstep(.1 + own, .72 + own, (uShore.x - at.y) / uShore.y * last);
    float filled = 1. - smoothstep(.03, .6, (uShore.x - pixel.y) / uShore.y * last);
    // Daylight passes through clear blue on the way, as black to cream is gray.
    vec3 clear = mix(vec3(.3, .53, .93), uPaper, max(uNight, smoothstep(.3, 1., filled)));
    page = mix(page, clear, smoothstep(0., mix(.6, 1., uNight), filled));
    color = vec4(mix(page, uPaper, drawn.b * turned), 1.);
}`;
