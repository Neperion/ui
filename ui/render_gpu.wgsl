// ui's GPU renderer: one instanced quad a rectangle, a glyph, a piece of a
// line or shape, or a picture. Everything is worked out per pixel the way
// the processor's renderer does it (render_cpu.nox), so both draw the same.

struct View {
    size: vec2f,        // the target, in pixels
    srgb: f32,          // 1: the target is sRGB, so colours are made linear
    _pad: f32,
};
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var glyphs: texture_2d<f32>;
@group(0) @binding(2) var<storage, read> points: array<vec2f>;
@group(0) @binding(3) var bilinear: sampler;
@group(0) @binding(4) var colors: texture_2d<f32>;    // colour glyphs, not premultiplied
@group(1) @binding(0) var picture: texture_2d<f32>;    // premultiplied

// kind's low byte; its other bits are flags
const BOX: u32 = 0u;
const GLYPH: u32 = 1u;
const PATH: u32 = 2u;
const IMAGE: u32 = 3u;
const COLOR_GLYPH: u32 = 4u;
const GRADIENT: u32 = 0x100u;      // a box: fill to fill2, top to bottom
const ACROSS: u32 = 0x200u;        // the gradient goes left to right
const FILLED: u32 = 0x400u;        // a path: its inside is filled too

struct Quad {
    @location(0) rect: vec4f,           // x, y, width, height in pixels
    @location(1) uv: vec4f,             // a glyph: its top left texel; a picture: the part shown, in its pixels
    @location(2) shape: vec4f,          // radius, border width, blur; a path: half its width in w
    @location(3) fill: vec4f,           // a glyph: its colour
    @location(4) border_color: vec4f,   // a path: its stroke
    @location(5) fill2: vec4f,          // a gradient's other end; a picture: its tint
    @location(6) kind: u32,
    @location(7) path: vec4u,           // a path: first point, points, first segment, segments here
};

struct Out {
    @builtin(position) position: vec4f,
    @location(0) @interpolate(flat) rect: vec4f,
    @location(1) @interpolate(flat) uv: vec4f,
    @location(2) @interpolate(flat) shape: vec4f,
    @location(3) @interpolate(flat) fill: vec4f,
    @location(4) @interpolate(flat) border_color: vec4f,
    @location(5) @interpolate(flat) fill2: vec4f,
    @location(6) @interpolate(flat) kind: u32,
    @location(7) @interpolate(flat) path: vec4u,
};

@vertex
fn vertex(@builtin(vertex_index) i: u32, q: Quad) -> Out {
    // two triangles: (0,0) (1,0) (0,1), (0,1) (1,0) (1,1)
    let corner = vec2f(f32(i == 1u || i == 4u || i == 5u), f32(i == 2u || i == 3u || i == 5u));
    var p = q.rect.xy + corner * q.rect.zw;
    if (q.kind & 0xffu) == IMAGE {
        p = floor(p + 0.5);     // a picture covers the pixels the processor's does; it is placed by `rect`
    }
    var out: Out;
    out.position = vec4f(p.x / view.size.x * 2.0 - 1.0, 1.0 - p.y / view.size.y * 2.0, 0.0, 1.0);
    out.rect = q.rect;
    out.uv = q.uv;
    out.shape = q.shape;
    out.fill = q.fill;
    out.border_color = q.border_color;
    out.fill2 = q.fill2;
    out.kind = q.kind;
    out.path = q.path;
    return out;
}

fn linear(c: vec3f) -> vec3f {
    return select(pow((c + 0.055) / 1.055, vec3f(2.4)), c / 12.92, c <= vec3f(0.04045));
}

// `c` covering `coverage` of the pixel, premultiplied.
fn paint(c: vec4f, coverage: f32) -> vec4f {
    var rgb = c.rgb;
    if view.srgb > 0.5 {
        rgb = linear(rgb);
    }
    let a = c.a * coverage;
    return vec4f(rgb * a, a);
}

// `top` over `under`, both premultiplied.
fn over(top: vec4f, under: vec4f) -> vec4f {
    return top + under * (1.0 - top.a);
}

// The distance from `p` to the edge of the rounded box `rect` (radius `r`),
// negative inside.
fn box_distance(p: vec2f, rect: vec4f, radius: f32) -> f32 {
    let half = rect.zw * 0.5;
    let r = min(radius, min(half.x, half.y));
    let q = abs(p - (rect.xy + half)) - half + r;
    if q.x > 0.0 && q.y > 0.0 {
        return length(q) - r;
    }
    return max(q.x, q.y) - r;
}

// How much of a pixel at distance `d` from an edge is covered: anti-aliased
// over a pixel, or faded over `blur` pixels.
fn edge(d: f32, blur: f32) -> f32 {
    if blur <= 0.0 {
        return clamp(0.5 - d, 0.0, 1.0);
    }
    let k = clamp(0.5 - d / blur, 0.0, 1.0);
    return k * k * (3.0 - 2.0 * k);
}

// Colours as unorm8 values are mixed the way Color.mix does it.
fn mix_bytes(a: vec4f, b: vec4f, t: f32) -> vec4f {
    let k = clamp(t, 0.0, 1.0);
    return floor((a + (b - a) * k) * 255.0 + 0.5) / 255.0;
}

fn draw_box(in: Out, pos: vec2f) -> vec4f {
    let blur = select(0.0, in.shape.z, in.shape.z > 1.0);
    let grow = ceil(blur / 2.0);
    let rect = vec4f(in.rect.xy + grow, in.rect.zw - 2.0 * grow);     // the box itself
    let d = box_distance(pos, rect, in.shape.x);
    let outer = edge(d, blur);
    var fill = in.fill;
    if (in.kind & GRADIENT) != 0u {
        var k = (pos.y - rect.y) / rect.w;
        if (in.kind & ACROSS) != 0u {
            k = (pos.x - rect.x) / rect.z;
        }
        fill = mix_bytes(in.fill, in.fill2, k);
    }
    if in.shape.y <= 0.0 || blur > 0.0 {
        return paint(fill, outer);
    }
    let inner = clamp(0.5 - (d + in.shape.y), 0.0, 1.0);
    return over(paint(in.border_color, outer - inner), paint(fill, inner));
}

fn segment_distance(p: vec2f, a: vec2f, b: vec2f) -> f32 {
    let ab = b - a;
    let len2 = dot(ab, ab);
    var k = 0.0;
    if len2 > 0.0 {
        k = clamp(dot(p - a, ab) / len2, 0.0, 1.0);
    }
    return length(p - a - ab * k);
}

// Segment `i` of a path of `count` points from `start`: the last goes back
// to the first.
fn point(start: u32, count: u32, i: u32) -> vec2f {
    return points[start + select(i, i - count, i >= count)];
}

fn draw_path(in: Out, p: vec2f) -> vec4f {
    let start = in.path.x;
    let count = in.path.y;
    let first = in.path.z;
    let n = in.path.w;
    let half = in.shape.w;
    let filled = (in.kind & FILLED) != 0u;
    var d = 1.0e30;
    var inside = false;
    for (var i = first; i < first + n; i++) {
        let a = point(start, count, i);
        let b = point(start, count, i + 1u);
        d = min(d, segment_distance(p, a, b));
        if filled && ((a.y > p.y) != (b.y > p.y)) {
            let cross = a.x + (p.y - a.y) / (b.y - a.y) * (b.x - a.x);
            if p.x < cross {
                inside = !inside;
            }
        }
    }
    if first > 0u {
        // the piece before has the pixels nearer its last segment
        if segment_distance(p, point(start, count, first - 1u), point(start, count, first)) <= d {
            discard;
        }
    }
    var out = vec4f(0.0);
    if filled {
        out = paint(in.fill, clamp(select(0.5 - d, 0.5 + d, inside), 0.0, 1.0));
    }
    if half > 0.0 {
        out = over(paint(in.border_color, clamp(half + 0.5 - d, 0.0, 1.0)), out);
    }
    return out;
}

fn draw_image(in: Out, p: vec2f) -> vec4f {
    var coverage = 1.0;
    if in.shape.x > 0.0 {
        coverage = clamp(0.5 - box_distance(p, in.rect, in.shape.x), 0.0, 1.0);
    }
    let size = vec2f(textureDimensions(picture));
    // samples stay half a pixel inside the part shown (as on the processor)
    let lo = in.uv.xy + 0.5;
    let hi = in.uv.xy + in.uv.zw - 0.5;
    let middle = in.uv.xy + in.uv.zw * 0.5;
    let at = clamp(in.uv.xy + (p - in.rect.xy) * in.uv.zw / in.rect.zw, select(lo, middle, hi < lo), select(hi, middle, hi < lo));
    var c = textureSampleLevel(picture, bilinear, at / size, 0.0);
    let tint = in.fill2;
    c = c * vec4f(tint.rgb * tint.a, tint.a);
    if view.srgb > 0.5 && c.a > 0.0 {
        c = vec4f(linear(c.rgb / c.a) * c.a, c.a);
    }
    return c * coverage;
}

@fragment
fn fragment(in: Out) -> @location(0) vec4f {
    let pos = in.position.xy;           // the pixel's centre
    let kind = in.kind & 0xffu;
    if kind == GLYPH {
        let texel = vec2i(in.uv.xy + floor(pos - in.rect.xy));
        return paint(in.fill, textureLoad(glyphs, texel, 0).r);
    }
    if kind == COLOR_GLYPH {
        // its own colours, as opaque as the text
        let texel = vec2i(in.uv.xy + floor(pos - in.rect.xy));
        let c = textureLoad(colors, texel, 0);
        var rgb = c.rgb;
        if view.srgb > 0.5 {
            rgb = linear(rgb);
        }
        let a = c.a * in.fill.a;
        return vec4f(rgb * a, a);
    }
    if kind == PATH {
        return draw_path(in, pos);
    }
    if kind == IMAGE {
        return draw_image(in, pos);
    }
    return draw_box(in, pos);
}
