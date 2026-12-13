// nox-ui's GPU renderer: one instanced quad a rectangle or a glyph.
// Rounded boxes and their borders are worked out per pixel the way the
// processor's renderer does it (render_cpu.nox), so both draw the same.

struct View {
    size: vec2f,        // the target, in pixels
    srgb: f32,          // 1: the target is sRGB, so colours are made linear
    _pad: f32,
};
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var glyphs: texture_2d<f32>;

struct Quad {
    @location(0) rect: vec4f,           // x, y, width, height in pixels
    @location(1) uv: vec2f,             // a glyph: its top left texel in the atlas
    @location(2) shape: vec2f,          // a box: corner radius, border width
    @location(3) fill: vec4f,           // a glyph: its colour
    @location(4) border_color: vec4f,
    @location(5) kind: u32,             // 0 a box, 1 a glyph
};

struct Out {
    @builtin(position) position: vec4f,
    @location(0) @interpolate(flat) rect: vec4f,
    @location(1) @interpolate(flat) uv: vec2f,
    @location(2) @interpolate(flat) shape: vec2f,
    @location(3) @interpolate(flat) fill: vec4f,
    @location(4) @interpolate(flat) border_color: vec4f,
    @location(5) @interpolate(flat) kind: u32,
};

@vertex
fn vertex(@builtin(vertex_index) i: u32, q: Quad) -> Out {
    // two triangles: (0,0) (1,0) (0,1), (0,1) (1,0) (1,1)
    let corner = vec2f(f32(i == 1u || i == 4u || i == 5u), f32(i == 2u || i == 3u || i == 5u));
    let p = q.rect.xy + corner * q.rect.zw;
    var out: Out;
    out.position = vec4f(p.x / view.size.x * 2.0 - 1.0, 1.0 - p.y / view.size.y * 2.0, 0.0, 1.0);
    out.rect = q.rect;
    out.uv = q.uv;
    out.shape = q.shape;
    out.fill = q.fill;
    out.border_color = q.border_color;
    out.kind = q.kind;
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

@fragment
fn fragment(in: Out) -> @location(0) vec4f {
    let pos = in.position.xy;           // the pixel's centre
    if in.kind == 1u {
        let texel = vec2i(in.uv + floor(pos - in.rect.xy));
        return paint(in.fill, textureLoad(glyphs, texel, 0).r);
    }
    // the distance to the rounded box's edge, negative inside
    let half = in.rect.zw * 0.5;
    let r = min(in.shape.x, min(half.x, half.y));
    let q = abs(pos - (in.rect.xy + half)) - half + r;
    var d: f32;
    if q.x > 0.0 && q.y > 0.0 {
        d = length(q) - r;
    } else {
        d = max(q.x, q.y) - r;
    }
    let outer = clamp(0.5 - d, 0.0, 1.0);
    if in.shape.y <= 0.0 {
        return paint(in.fill, outer);
    }
    let inner = clamp(0.5 - (d + in.shape.y), 0.0, 1.0);
    let ring = paint(in.border_color, outer - inner);
    return ring + paint(in.fill, inner) * (1.0 - ring.a);
}
