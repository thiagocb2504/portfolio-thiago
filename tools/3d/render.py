"""Capas 3D dos projetos, renderizadas no Blender (Cycles), sem janela.

Cada projeto é um objeto modelado por código. O script renderiza o objeto virado em
COLS × ROWS ângulos; o build.py junta os quadros numa sprite que a órbita troca conforme o
cursor. Uso (veja tools/3d/README.md):

    blender -b -P render.py -- <projeto> <pasta_saida> <GeistMono.ttf> <InstrumentSerif-Italic.ttf> [preview]
"""
import bpy, bmesh, math, random, sys
from mathutils import Vector, Matrix

ARGS = sys.argv[sys.argv.index("--") + 1:]
PROJECT, OUT, MONO_PATH, SERIF_PATH = ARGS[:4]
PREVIEW = "preview" in ARGS[4:]

# ângulos: esquerda → direita e cima → baixo (o objeto "olha" para o cursor)
COLS, ROWS = 11, 3
YAW = [-30 + 60 * i / (COLS - 1) for i in range(COLS)]
PITCH = [-12, 0, 12]
FRAME_W, FRAME_H = 640, 337  # proporção 1,9 dos itens da órbita

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
random.seed(7)


# ---------------------------------------------------------------- materiais
def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1,)


# mesmas cores do css/style.css
PAPER, INK, RULE, RED = srgb("#0b0909"), srgb("#f2ebe6"), srgb("#2a2222"), srgb("#ff1a1a")


def mat(name, color, metal=0.0, rough=0.5, emit=None, strength=0.0, transmission=0.0, ior=1.45):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:  # Blender < 5 ainda pede use_nodes
        m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = color
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    b.inputs["IOR"].default_value = ior
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if emit:
        b.inputs["Emission Color"].default_value = emit
        b.inputs["Emission Strength"].default_value = strength
    return m


def neon(strength=20):
    return mat("Neon", (0, 0, 0, 1), emit=RED, strength=strength)


INK_METAL = mat("InkMetal", INK, metal=0.6, rough=0.3)
DARK = mat("Dark", srgb("#1c1616"), metal=0.25, rough=0.38)

# ---------------------------------------------------------------- geometria
PARTS = []  # tudo o que pertence ao objeto do projeto


def keep(ob, material=None, parent=None):
    if material:
        ob.data.materials.append(material)
    if ob not in PARTS:
        PARTS.append(ob)
    if parent:
        ob.parent = parent
    return ob


def link_mesh(name, bm, smooth=True):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    return ob


def lathe(name, profile, segs=72, closed=False, sharp=False):
    """Perfil (raio, altura) girado em volta do eixo Z; sharp mantém as quinas do perfil."""
    bm = bmesh.new()
    vs = [bm.verts.new((r, 0, z)) for r, z in profile]
    es = [bm.edges.new((vs[i], vs[i + 1])) for i in range(len(vs) - 1)]
    if closed:
        es.append(bm.edges.new((vs[-1], vs[0])))
    bmesh.ops.spin(bm, geom=vs + es, cent=(0, 0, 0), axis=(0, 0, 1),
                   angle=math.tau, steps=segs, use_merge=True)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = link_mesh(name, bm)
    if sharp:
        ob.modifiers.new("Sharp", "EDGE_SPLIT").split_angle = math.radians(40)
    return ob


def slab(name, w, h, d, r, edge=0.012):
    """Placa de cantos arredondados no plano XY, espessura d em Z (centrada)."""
    bm = bmesh.new()
    vs = [bm.verts.new((x * w / 2, y * h / 2, 0)) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    bm.faces.new(vs)
    if r > 0:
        bmesh.ops.bevel(bm, geom=list(bm.verts), offset=min(r, w / 2 - 1e-4, h / 2 - 1e-4),
                        segments=12, affect="VERTICES", profile=0.5)
    ob = link_mesh(name, bm, smooth=False)
    s = ob.modifiers.new("Solid", "SOLIDIFY")
    s.thickness = d
    s.offset = 0
    if edge:
        b = ob.modifiers.new("Edge", "BEVEL")
        b.width = edge
        b.segments = 3
        b.limit_method = "ANGLE"
    return ob


def prim(kind, **kw):
    getattr(bpy.ops.mesh, f"primitive_{kind}_add")(**kw)
    ob = bpy.context.object
    return ob


def bevel(ob, w, segs=3):
    b = ob.modifiers.new("Bevel", "BEVEL")
    b.width = w
    b.segments = segs
    b.limit_method = "ANGLE"
    return ob


def smooth(ob):
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


FONTS = {}


def text(body, size, material, font="mono", extrude=0.01, align="CENTER"):
    if font not in FONTS:
        FONTS[font] = bpy.data.fonts.load(MONO_PATH if font == "mono" else SERIF_PATH)
    cu = bpy.data.curves.new("t", "FONT")
    cu.font = FONTS[font]
    cu.body = body
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = "CENTER"
    ob = bpy.data.objects.new("Text", cu)
    bpy.context.collection.objects.link(ob)
    return keep(ob, material)


def root(name, rot=(0, 0, 0)):
    ob = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(ob)
    ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


# ---------------------------------------------------------------- objetos
def build_pagamentos():
    """Cartão escuro, número de teste 4242 e símbolo de aproximação em neon."""
    R = root("Card", (72, -8, -18))
    W, H, T = 3.37, 2.125, 0.05
    card = keep(slab("Card", W, H, T, 0.16), mat("CardBody", srgb("#1c1616"), metal=0.25, rough=0.38), R)
    top = T / 2
    chip = keep(prim("cube", location=(-1.05, 0.25, top + 0.004)), mat("Chip", INK, metal=0.8, rough=0.3), R)
    chip.scale = (0.24, 0.18, 0.006)
    bevel(chip, 0.04, 4)
    for dx in (-0.08, 0.08):
        g = keep(prim("cube", location=(-1.05 + dx, 0.25, top + 0.011)), mat("Groove", RULE, metal=1, rough=0.5), R)
        g.scale = (0.004, 0.17, 0.002)
    for r in (0.09, 0.17, 0.25):
        cu = bpy.data.curves.new("arc", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 0.014
        sp = cu.splines.new("POLY")
        sp.points.add(23)
        for i in range(24):
            a = math.radians(-48 + 96 * i / 23)
            sp.points[i].co = (-0.62 + r * math.cos(a), 0.25 + r * math.sin(a), top + 0.01, 1)
        ob = bpy.data.objects.new("Arc", cu)
        bpy.context.collection.objects.link(ob)
        keep(ob, neon(25), R)
    ink = mat("CardInk", INK, metal=0.5, rough=0.35)
    for body, size, x, y, font, m in (
        ("4242 4242 4242 4242", 0.19, -1.32, -0.32, "mono", ink),
        ("THIAGO BRITO", 0.12, -1.32, -0.72, "mono", ink),
        ("12/30", 0.11, 0.62, -0.72, "mono", ink),
        ("payments", 0.3, 0.38, 0.66, "serif", neon(18)),
    ):
        t = text(body, size, m, font, extrude=0.004, align="LEFT")
        t.location = (x, y, top + 0.002)
        t.parent = R
    return R


def build_vinivinhos():
    """Garrafa escura com cápsula vermelha e uma taça com vinho."""
    R = root("Wine", (0, 0, 0))
    bottle = keep(lathe("Bottle", [(0, 0), (0.36, 0), (0.38, 0.04), (0.38, 1.6), (0.36, 1.78),
                                   (0.22, 2.08), (0.13, 2.3), (0.13, 2.78), (0.15, 2.8),
                                   (0.15, 2.9), (0, 2.9)]),
                  mat("BottleGlass", srgb("#0d120e"), rough=0.08, ior=1.5), R)
    bottle.location = (-0.62, 0.25, 0)
    foil = keep(lathe("Foil", [(0.138, 2.4), (0.138, 2.92), (0, 2.92)]),
                mat("Foil", srgb("#c0121c"), metal=0.9, rough=0.3), R)
    foil.location = bottle.location
    label = keep(lathe("Label", [(0.386, 0.55), (0.386, 1.3)]), mat("Label", srgb("#6b605a"), rough=0.65), R)
    label.location = bottle.location
    stripe = keep(lathe("Stripe", [(0.389, 0.72), (0.389, 0.77)]), neon(12), R)
    stripe.location = bottle.location

    # parede dupla explícita (externa e interna), sem solidify: a borda fica limpa
    glass = keep(lathe("Glass", [(0, 0), (0.48, 0), (0.48, 0.03), (0.07, 0.06), (0.045, 0.2),
                                 (0.045, 0.95), (0.09, 1.04), (0.3, 1.18), (0.46, 1.45),
                                 (0.49, 1.7), (0.42, 2.1), (0.402, 2.1), (0.472, 1.7),
                                 (0.442, 1.46), (0.285, 1.2), (0.08, 1.07), (0, 1.06)], closed=True),
                 mat("Glass", (1, 1, 1, 1), rough=0.02, transmission=1.0, ior=1.45), R)
    glass.location = (0.58, -0.25, 0)
    wine = keep(lathe("WineLiquid", [(0, 1.08), (0.09, 1.08), (0.29, 1.21), (0.43, 1.45),
                                     (0.445, 1.5), (0, 1.5)], closed=True),
                mat("WineLiquid", srgb("#9e0b16"), rough=0.05, transmission=1.0, ior=1.34), R)
    wine.location = glass.location
    return R


def build_doces():
    """Três brigadeiros com granulado em forminhas vermelhas."""
    R = root("Sweets", (0, 0, 0))
    choc = mat("Chocolate", srgb("#2b130b"), rough=0.55)
    sprinkle = mat("Sprinkle", srgb("#160804"), rough=0.3)
    paper = mat("Paper", srgb("#b3121a"), rough=0.5)
    for i, (x, y) in enumerate(((-0.62, 0.3), (0.62, 0.3), (0, -0.32))):
        cup = lathe(f"Cup{i}", [(0, 0), (0.4, 0), (0.5, 0.34)], segs=96)
        for v in cup.data.vertices:  # pregas da forminha
            a = math.atan2(v.co.y, v.co.x)
            k = 1 + 0.05 * math.cos(28 * a)
            v.co.x *= k
            v.co.y *= k
        cup.modifiers.new("Solid", "SOLIDIFY").thickness = 0.012
        keep(cup, paper, R).location = (x, y, 0)

        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=0.44)
        for v in bm.verts:
            v.co.z *= 0.9
        # granulado: bastões pequenos espalhados pela metade de cima
        for _ in range(420):
            d = Vector((random.gauss(0, 1), random.gauss(0, 1), abs(random.gauss(0, 1)) + 0.15)).normalized()
            p = Vector((d.x * 0.44, d.y * 0.44, d.z * 0.396))
            t = d.cross(Vector((random.random() - .5, random.random() - .5, random.random() - .5))).normalized()
            res = bmesh.ops.create_cube(bm, size=1)
            vs = res["verts"]
            rot = t.to_track_quat("Z", "Y").to_matrix().to_4x4()
            m = Matrix.Translation(p) @ rot @ Matrix.Diagonal((0.016, 0.016, 0.055, 1))
            bmesh.ops.transform(bm, matrix=m, verts=vs)
        ball = link_mesh(f"Ball{i}", bm)
        ball.data.materials.append(choc)
        ball.data.materials.append(sprinkle)
        n_ball = 48 * 22 + 48 * 2  # faces da esfera; o resto é granulado
        for j, p in enumerate(ball.data.polygons):
            p.material_index = 0 if j < n_ball else 1
        keep(ball, None, R).location = (x, y, 0.5)
    return R


def build_cadastro():
    """Chaves de JSON em neon envolvendo um usuário: a API de cadastro."""
    R = root("User", (90, 0, 0))
    for body, x in (("{", -1.25), ("}", 1.25)):
        t = text(body, 2.6, neon(2.5), "mono", extrude=0.12)
        t.location = (x, 0.05, 0)
        t.parent = R
    head = keep(smooth(prim("uv_sphere", radius=0.34, location=(0, 0.42, 0), segments=48, ring_count=24)),
                INK_METAL, R)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=0.62)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, 0),
                           plane_no=(0, 0, 1))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -1e-5], context="VERTS")
    for v in bm.verts:
        v.co.z *= 0.75
    bmesh.ops.contextual_create(bm, geom=[e for e in bm.edges if e.is_boundary])
    sh = link_mesh("Shoulders", bm)
    sh.rotation_euler = (math.radians(-90), 0, 0)
    sh.location = (0, -0.47, 0)
    keep(sh, INK_METAL, R)
    ring = keep(prim("torus", major_radius=0.95, minor_radius=0.014, location=(0, -0.05, -0.25),
                     major_segments=96, minor_segments=8), neon(3), R)
    return R


def build_cifra():
    """Disco da cifra de César: alfabeto externo e o interno deslocado em 3."""
    R = root("Cipher", (62, 0, 8))
    ring = keep(lathe("Outer", [(0.82, -0.06), (1.24, -0.06), (1.24, 0.06), (0.82, 0.06)], closed=True, sharp=True, segs=96),
                mat("Brushed", INK, metal=0.85, rough=0.32), R)
    inner = keep(lathe("Inner", [(0, -0.08), (0.8, -0.08), (0.8, 0.08), (0, 0.08)], closed=True, sharp=True, segs=96),
                 DARK, R)
    letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    ink_dark = mat("Engrave", srgb("#1c1616"), rough=0.5)
    for i, ch in enumerate(letters):
        a = math.pi / 2 - math.tau * i / 26
        t = text(ch, 0.17, ink_dark, "mono", extrude=0.006)
        t.location = (1.03 * math.cos(a), 1.03 * math.sin(a), 0.062)
        t.rotation_euler = (0, 0, a - math.pi / 2)
        t.parent = R
        t2 = text(letters[(i + 3) % 26], 0.15, neon(8), "mono", extrude=0.006)
        t2.location = (0.64 * math.cos(a), 0.64 * math.sin(a), 0.082)
        t2.rotation_euler = (0, 0, a - math.pi / 2)
        t2.parent = R
    hub = keep(lathe("Hub", [(0, 0.08), (0.16, 0.08), (0.16, 0.14), (0, 0.16)], closed=True, sharp=True),
               mat("Hub", INK, metal=0.9, rough=0.25), R)
    k = text("+3", 0.13, neon(10), "mono", extrude=0.006)
    k.location = (0, 0, 0.162)
    k.parent = R
    tick = keep(prim("cone", vertices=3, radius1=0.08, depth=0.04, location=(0, 1.33, 0)), neon(16), R)
    tick.rotation_euler = (0, 0, math.pi)
    return R


def build_calculadora():
    """Calculadora no estilo do macOS, com os operadores em vermelho."""
    R = root("Calc", (70, -6, -16))
    body = keep(slab("Body", 1.9, 2.95, 0.16, 0.24), mat("CalcBody", srgb("#161212"), metal=0.3, rough=0.35), R)
    top = 0.08
    disp = text("120,5", 0.42, INK_METAL, "mono", extrude=0.006, align="RIGHT")
    disp.location = (0.8, 1.05, top)
    disp.parent = R
    keys = [["AC", "±", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "−"],
            ["1", "2", "3", "+"], ["0", None, ",", "="]]
    gray = mat("KeyGray", srgb("#4a3e3e"), rough=0.4)
    dark = mat("KeyDark", srgb("#2a2222"), rough=0.4)
    red = mat("KeyRed", srgb("#d90f0f"), rough=0.35, emit=RED, strength=1.5)
    label_ink = mat("KeyInk", INK, rough=0.4)
    xs = [-0.63, -0.21, 0.21, 0.63]
    ys = [0.5, 0.08, -0.34, -0.76, -1.18]
    for r, row in enumerate(keys):
        for c, lab in enumerate(row):
            if lab is None:
                continue
            m = red if c == 3 else gray if r == 0 else dark
            w = 0.76 if lab == "0" else 0.34
            x = -0.42 if lab == "0" else xs[c]
            key = keep(slab(f"Key{lab}", w, 0.34, 0.05, 0.17, edge=0.01), m, R)
            key.location = (x, ys[r], top + 0.02)
            t = text(lab, 0.15, label_ink, "mono", extrude=0.004)
            t.location = (x, ys[r], top + 0.047)
            t.parent = R
    return R


def build_campo():
    """Pedaço do campo minado: números, uma bandeira e a mina."""
    R = root("Mines", (52, 0, -14))
    closed = mat("TileClosed", srgb("#4a3e3e"), metal=0.2, rough=0.4)
    opened = mat("TileOpen", srgb("#161212"), rough=0.5)
    boom = mat("TileBoom", srgb("#8a0a10"), rough=0.4, emit=RED, strength=1.2)
    grid = [["#", "1", "1", "F"],
            ["#", "2", "*", "1"],
            ["1", "1", "1", "#"]]
    S, G = 0.72, 0.06
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            x = (c - 1.5) * (S + G)
            y = (1 - r) * (S + G)
            raised = cell in "#F"
            h = 0.22 if raised else 0.06
            tile = keep(prim("cube", location=(x, y, h / 2)), boom if cell == "*" else closed if raised else opened, R)
            tile.scale = (S / 2, S / 2, h / 2)
            bevel(tile, 0.03 if raised else 0.01)
            if cell in "12":
                t = text(cell, 0.42, neon(14 if cell == "2" else 8), "mono", extrude=0.01)
                t.location = (x, y, h + 0.006)
                t.parent = R
            if cell == "F":
                pole = keep(prim("cylinder", radius=0.025, depth=0.6, location=(x - 0.1, y, h + 0.3)), INK_METAL, R)
                bm = bmesh.new()
                a = bm.verts.new((0, 0, 0))
                b = bm.verts.new((0, 0, -0.26))
                cc = bm.verts.new((0.3, 0, -0.13))
                bm.faces.new((a, b, cc))
                flag = link_mesh("Flag", bm, smooth=False)
                flag.modifiers.new("Solid", "SOLIDIFY").thickness = 0.02
                flag.location = (x - 0.075, y, h + 0.58)
                flag.rotation_euler = (math.radians(90), 0, 0)
                keep(flag, neon(6), R)
            if cell == "*":
                mine = keep(smooth(prim("uv_sphere", radius=0.2, location=(x, y, h + 0.22), segments=32, ring_count=16)),
                            mat("Mine", srgb("#0b0909"), metal=0.6, rough=0.25), R)
                for d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1),
                          (.7, .7, 0), (-.7, .7, 0), (.7, -.7, 0), (-.7, -.7, 0),
                          (.6, 0, .6), (-.6, 0, .6), (0, .6, .6), (0, -.6, .6)):
                    v = Vector(d).normalized()
                    sp = keep(prim("cone", vertices=12, radius1=0.045, depth=0.16,
                                   location=Vector((x, y, h + 0.22)) + v * 0.26),
                              mat("Spike", srgb("#0b0909"), metal=0.6, rough=0.3), R)
                    sp.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
    return R


def build_banco():
    """Cofre com porta de seam em neon, segredo e manivela."""
    R = root("Safe", (0, 0, -24))
    steel = mat("Steel", srgb("#1f1919"), metal=0.6, rough=0.35)
    body = keep(prim("cube", location=(0, 0.1, 0)), steel, R)
    body.scale = (0.95, 0.8, 0.95)
    bevel(body, 0.06, 4)
    glow = keep(prim("cube", location=(0, -0.69, 0)), neon(10), R)
    glow.scale = (0.8, 0.02, 0.8)
    door = keep(prim("cube", location=(0, -0.73, 0)), mat("Door", srgb("#2a2222"), metal=0.6, rough=0.3), R)
    door.scale = (0.77, 0.04, 0.77)
    bevel(door, 0.03, 3)
    dial = keep(prim("cylinder", radius=0.3, depth=0.1, location=(-0.2, -0.81, 0.12), vertices=64),
                mat("Dial", INK, metal=0.9, rough=0.25), R)
    dial.rotation_euler = (math.radians(90), 0, 0)
    bevel(dial, 0.02)
    for i in range(24):
        a = math.tau * i / 24
        tk = keep(prim("cube", location=(-0.2 + 0.25 * math.cos(a), -0.865, 0.12 + 0.25 * math.sin(a))),
                  mat("Tick", srgb("#1c1616"), rough=0.5), R)
        tk.scale = (0.006, 0.004, 0.03 if i % 6 else 0.05)
        tk.rotation_euler = (0, -a + math.pi / 2, 0)
    knob = keep(prim("cylinder", radius=0.1, depth=0.12, location=(-0.2, -0.88, 0.12), vertices=32),
                mat("Knob", srgb("#141010"), metal=0.5, rough=0.3), R)
    knob.rotation_euler = (math.radians(90), 0, 0)
    mark = keep(prim("cube", location=(-0.2, -0.86, 0.43)), neon(16), R)
    mark.scale = (0.015, 0.01, 0.03)
    hub = keep(prim("cylinder", radius=0.07, depth=0.12, location=(0.42, -0.82, -0.18), vertices=32), INK_METAL, R)
    hub.rotation_euler = (math.radians(90), 0, 0)
    for i in range(3):
        a = math.radians(90 + 120 * i)
        d = Vector((math.cos(a), 0, math.sin(a)))
        c = Vector((0.42, -0.86, -0.18))
        sp = keep(prim("cylinder", radius=0.022, depth=0.3, location=c + d * 0.15, vertices=16), INK_METAL, R)
        sp.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        keep(smooth(prim("uv_sphere", radius=0.045, location=c + d * 0.3)), INK_METAL, R)
    for sx in (-0.75, 0.75):
        for sy in (-0.5, 0.65):
            f = keep(prim("cube", location=(sx, sy, -1.0)), steel, R)
            f.scale = (0.1, 0.1, 0.06)
    c = text("C", 0.28, neon(12), "serif", extrude=0.01)
    c.location = (0.42, -0.77, 0.45)
    c.rotation_euler = (math.radians(90), 0, 0)
    c.parent = R
    return R


ANIM = {}  # partes que mudam a cada quadro na animação do cofre


def child(ob, parent, loc, material=None):
    """Prende ob a parent, com loc relativo a ele."""
    keep(ob, material, parent)
    ob.location = loc
    return ob


def empty(name, parent, loc):
    ob = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(ob)
    ob.parent = parent
    ob.location = loc
    return ob


def build_cofre():
    """O cofre da seção de currículo: oco, com a porta numa dobradiça e o currículo dentro."""
    R = root("Vault", (0, 0, 10))
    steel = mat("Steel", srgb("#1f1919"), metal=0.6, rough=0.35)
    body = keep(prim("cube", location=(0, 0.1, 0)), steel, R)
    body.scale = (0.95, 0.8, 0.95)
    cavity = prim("cube", location=(0, 0, 0))
    cavity.scale = (0.78, 0.8, 0.78)
    cavity.parent = R
    cavity.hide_render = True
    cut = body.modifiers.new("Cavity", "BOOLEAN")
    cut.operation = "DIFFERENCE"
    cut.object = cavity
    bevel(body, 0.04, 3)
    for sx in (-0.75, 0.75):
        for sy in (-0.5, 0.65):
            f = keep(prim("cube", location=(sx, sy, -1.0)), steel, R)
            f.scale = (0.1, 0.1, 0.06)

    # neon na boca do cofre: aparece pela fresta com a porta fechada
    rim = neon(6)
    for loc, sc in (((0, -0.66, 0.77), (0.78, 0.01, 0.012)), ((0, -0.66, -0.77), (0.78, 0.01, 0.012)),
                    ((0.77, -0.66, 0), (0.012, 0.01, 0.78)), ((-0.77, -0.66, 0), (0.012, 0.01, 0.78))):
        b = keep(prim("cube", location=loc), rim, R)
        b.scale = sc

    # dentro: prateleira, o currículo e uma luz que acende quando a porta abre
    shelf = keep(prim("cube", location=(0, 0.25, -0.52)), mat("Shelf", srgb("#141010"), metal=0.4, rough=0.4), R)
    shelf.scale = (0.74, 0.5, 0.02)
    paper = keep(slab("Paper", 0.8, 1.06, 0.012, 0.02, edge=0), mat("Paper", INK, rough=0.7, emit=INK, strength=0.5), R)
    paper.location = (0, 0.38, 0.03)
    paper.rotation_euler = (math.radians(80), 0, 0)
    t = text("Thiago Brito", 0.11, mat("PaperInk", srgb("#141010"), rough=0.6), "serif", extrude=0.002)
    child(t, paper, (0, 0.33, 0.008))
    t = text("CURRÍCULO", 0.06, neon(4), "mono", extrude=0.002)
    child(t, paper, (0, 0.44, 0.008))
    gray = mat("PaperLine", srgb("#8a7f78"), rough=0.7)
    for i, w in enumerate((0.58, 0.5, 0.6, 0.44, 0.56, 0.48, 0.36, 0.54, 0.4)):
        ln = child(prim("cube"), paper, (-0.3 + w / 2, 0.19 - i * 0.075, 0.008), gray)
        ln.scale = (w / 2, 0.01, 0.002)
    d = bpy.data.lights.new("Inside", "AREA")
    d.size, d.color, d.energy = 1.2, (1, 0.12, 0.08), 0
    lamp = bpy.data.objects.new("Inside", d)
    bpy.context.collection.objects.link(lamp)
    lamp.parent = R
    lamp.location = (0, 0.55, 0.6)
    lamp.rotation_euler = (math.radians(-120), 0, 0)
    ANIM["lamp"] = d

    # porta, presa na dobradiça da esquerda; segredo e manivela giram sobre ela
    H = empty("Hinge", R, (-0.78, -0.73, 0))
    door = child(prim("cube"), H, (0.78, 0, 0), mat("Door", srgb("#2a2222"), metal=0.6, rough=0.3))
    door.scale = (0.77, 0.04, 0.77)
    bevel(door, 0.03, 3)
    D = empty("Dial", H, (0.58, -0.08, 0.12))
    dial = child(prim("cylinder", radius=0.3, depth=0.1, vertices=64), D, (0, 0, 0), mat("Dial", INK, metal=0.9, rough=0.25))
    dial.rotation_euler = (math.radians(90), 0, 0)
    bevel(dial, 0.02)
    tick_mat = mat("Tick", srgb("#1c1616"), rough=0.5)
    for i in range(24):
        a = math.tau * i / 24
        tk = child(prim("cube"), D, (0.25 * math.cos(a), -0.055, 0.25 * math.sin(a)), tick_mat)
        tk.scale = (0.006, 0.004, 0.03 if i % 6 else 0.05)
        tk.rotation_euler = (0, -a + math.pi / 2, 0)
    knob = child(prim("cylinder", radius=0.1, depth=0.12, vertices=32), D, (0, -0.07, 0), mat("Knob", srgb("#141010"), metal=0.5, rough=0.3))
    knob.rotation_euler = (math.radians(90), 0, 0)
    grip = child(prim("cube"), D, (0, -0.135, 0), INK_METAL)  # marca no botão: mostra o giro
    grip.scale = (0.012, 0.006, 0.07)
    mark = child(prim("cube"), H, (0.58, -0.13, 0.43), neon(16))
    mark.scale = (0.015, 0.01, 0.03)
    W = empty("Wheel", H, (1.2, -0.09, -0.18))
    hub = child(prim("cylinder", radius=0.07, depth=0.12, vertices=32), W, (0, 0, 0), INK_METAL)
    hub.rotation_euler = (math.radians(90), 0, 0)
    for i in range(3):
        a = math.radians(90 + 120 * i)
        v = Vector((math.cos(a), 0, math.sin(a)))
        sp = child(prim("cylinder", radius=0.022, depth=0.3, vertices=16), W, Vector((0, -0.04, 0)) + v * 0.15, INK_METAL)
        sp.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
        child(smooth(prim("uv_sphere", radius=0.045)), W, Vector((0, -0.04, 0)) + v * 0.3, INK_METAL)
    cv = text("CV", 0.26, neon(12), "serif", extrude=0.01)
    child(cv, H, (1.2, -0.04, 0.45))
    cv.rotation_euler = (math.radians(90), 0, 0)
    ANIM.update(hinge=H, dial=D, wheel=W)
    return R



def build_mina():
    """A mina do campo minado, sozinha e com fundo transparente: vira o 0 da página 404."""
    R = root("Mine", (12, 0, 18))
    black = mat("MineBody", srgb("#0b0909"), metal=0.7, rough=0.22)
    keep(smooth(prim("uv_sphere", radius=0.5, segments=64, ring_count=32)), black, R)
    golden = math.pi * (3 - math.sqrt(5))
    for i in range(18):  # espinhos espalhados por igual (espiral de Fibonacci)
        z = 1 - 2 * (i + 0.5) / 18
        r = math.sqrt(1 - z * z)
        v = Vector((r * math.cos(golden * i), r * math.sin(golden * i), z))
        base = keep(prim("cylinder", radius=0.05, depth=0.22, vertices=16, location=v * 0.58), black, R)
        base.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
        tip = keep(smooth(prim("uv_sphere", radius=0.065, segments=16, ring_count=8, location=v * 0.7)),
                   mat("Tip", srgb("#2a2222"), metal=0.8, rough=0.3), R)
    belt = keep(prim("torus", major_radius=0.51, minor_radius=0.025, major_segments=96, minor_segments=12),
                neon(8), R)
    return R



def build_arquitetura():
    """A API de Cadastro em camadas: uma requisição desce do controller até o banco H2."""
    R = root("Layers", (0, 0, 0))
    ANIM["plates"] = []
    ink = mat("LayerInk", INK, metal=0.4, rough=0.4)
    layers = (
        (1.5, "UsuarioController", "@RestController · HTTP"),
        (0.6, "UsuarioService", "@Service · regras"),
        (-0.3, "UsuarioRepository", "JpaRepository · dados"),
    )
    for z, name, role in layers:
        m = mat(f"Plate{name}", srgb("#1c1616"), metal=0.3, rough=0.35, emit=RED, strength=0)
        plate = keep(slab(f"Plate{name}", 2.8, 1.7, 0.1, 0.12), m, R)
        plate.location = (0, 0, z)
        edge = keep(slab(f"Edge{name}", 2.86, 1.76, 0.02, 0.14, edge=0), neon(3), R)
        edge.location = (0, 0, z - 0.06)
        t = text(name, 0.23, ink, "mono", extrude=0.006, align="LEFT")
        t.location = (-1.25, -0.42, z + 0.051)
        t.parent = R
        r = text(role, 0.15, neon(4), "mono", extrude=0.004, align="LEFT")
        r.location = (-1.25, -0.68, z + 0.051)
        r.parent = R
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        ANIM["plates"].append((z, b))

    dbm = mat("H2", srgb("#1c1616"), metal=0.5, rough=0.3, emit=RED, strength=0)
    db = keep(prim("cylinder", radius=0.55, depth=0.6, vertices=64, location=(0, 0, -1.25)), dbm, R)
    bevel(db, 0.03)
    for dz in (-0.12, 0.12):
        ring = keep(prim("torus", major_radius=0.555, minor_radius=0.012, major_segments=96, minor_segments=8,
                         location=(0, 0, -1.25 + dz)), neon(6), R)
    h2 = text("H2", 0.28, ink, "mono", extrude=0.01)
    h2.location = (0, -0.56, -1.25)
    h2.rotation_euler = (math.radians(90), 0, 0)
    h2.parent = R
    ANIM["db"] = next(n for n in dbm.node_tree.nodes if n.type == "BSDF_PRINCIPLED")

    # o fio por onde a requisição passa e o pulso que desce por ele
    wire = keep(prim("cylinder", radius=0.012, depth=4.4, vertices=12, location=(1.05, 0.35, 0.55)),
                mat("Wire", RULE, metal=0.5, rough=0.4), R)
    packet = keep(smooth(prim("uv_sphere", radius=0.09, segments=24, ring_count=12, location=(1.05, 0.35, 2.6))),
                  mat("Packet", (1, 1, 1, 1), emit=(1, 0.35, 0.3, 1), strength=30), R)
    d = bpy.data.lights.new("PacketLight", "POINT")
    d.energy, d.color, d.shadow_soft_size = 60, (1, 0.15, 0.1), 0.1
    pl = bpy.data.objects.new("PacketLight", d)
    bpy.context.collection.objects.link(pl)
    pl.parent = packet
    req = text("POST /usuario", 0.22, neon(8), "mono", extrude=0.004, align="LEFT")
    req.location = (1.2, 0.35, 2.55)
    req.rotation_euler = (math.radians(90), 0, 0)
    req.parent = R
    ANIM["packet"] = packet
    return R


BUILDERS = {
    "vinivinhos": build_vinivinhos, "doces": build_doces, "pagamentos": build_pagamentos,
    "cadastro": build_cadastro, "cifra": build_cifra, "calculadora": build_calculadora,
    "campo": build_campo, "banco": build_banco, "cofre": build_cofre, "mina": build_mina, "arquitetura": build_arquitetura,
}

# ---------------------------------------------------------------- cena comum
world = bpy.data.worlds.new("W")
scene.world = world
if world.node_tree is None:
    world.use_nodes = True
bg = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
bg.inputs["Color"].default_value = PAPER
bg.inputs["Strength"].default_value = 0.15

floor = prim("plane", size=60)
floor.data.materials.append(mat("Floor", PAPER, rough=0.22))
line = prim("cube", location=(0, 2.4, 0.01))
line.scale = (9, 0.01, 0.008)
line.data.materials.append(neon(20))

obj_root = BUILDERS[PROJECT]()
for ob in list(obj_root.children_recursive):
    if ob not in PARTS:
        PARTS.append(ob)

# todos os objetos com o mesmo tamanho na tela: cabem numa caixa de 3,6 × 2,5
bpy.context.view_layer.update()
lo, hi = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for ob in PARTS:
    for c in ob.bound_box:
        w = ob.matrix_world @ Vector(c)
        lo = Vector(map(min, lo, w))
        hi = Vector(map(max, hi, w))
size, center = hi - lo, (hi + lo) / 2
k = min(3.6 / size.x, 2.5 / size.z)
pivot = bpy.data.objects.new("Pivot", None)
bpy.context.collection.objects.link(pivot)
obj_root.parent = pivot
obj_root.location = obj_root.location - center
pivot.scale = (k, k, k)
pivot.location = (0, 0, 1.7)
print(f"{PROJECT}: tamanho {tuple(round(v, 2) for v in size)} escala {k:.2f}")

# luzes de contorno vermelhas só no objeto (light linking): o chão fica limpo
only_obj = bpy.data.collections.new("Only")
for ob in PARTS:
    only_obj.objects.link(ob)


def area(name, loc, target, energy, color, size, only=None):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color[:3], size
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if only is not None:
        o.light_linking.receiver_collection = only


area("Key", (-3, -7, 4.5), (0, 0, 1.6), 900, (1, 0.95, 0.92), 5)
area("Fill", (4, -6, 1.2), (0, 0, 1.6), 160, (1, 0.9, 0.88), 3)
area("RimRed", (3.5, 3, 2.8), (0, 0, 1.6), 1600, (1, 0.05, 0.04), 2.5, only=only_obj)
area("RimRed2", (-4, 2.5, 1.6), (0, 0, 1.6), 900, (1, 0.08, 0.05), 2, only=only_obj)

cam_d = bpy.data.cameras.new("Cam")
cam_d.lens = 60
cam = bpy.data.objects.new("Cam", cam_d)
bpy.context.collection.objects.link(cam)
cam.location = (0.3, -11.5, 2.3)
cam.rotation_euler = (Vector((0.15, 0, 1.55)) - cam.location).to_track_quat("-Z", "Y").to_euler()
scene.camera = cam
cam_d.dof.use_dof = True
cam_d.dof.focus_object = pivot
cam_d.dof.aperture_fstop = 2.8

try:
    scene.render.engine = "CYCLES"
except TypeError as e:
    print("engine:", e)
glassy = PROJECT == "vinivinhos"
scene.cycles.samples = (160 if glassy else 64) if not PREVIEW else (256 if glassy else 128)
scene.cycles.use_denoising = True
scene.render.resolution_percentage = 100
try:
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Punchy"
except TypeError as e:
    print("view:", e)
scene.render.image_settings.file_format = "PNG"


def shot(path, yaw, pitch):
    pivot.rotation_euler = (math.radians(pitch), 0, math.radians(yaw))
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


sep = "\\" if "\\" in OUT else "/"


def keyed(f, keys):
    """Valor no quadro f, com transição suave entre os pares (quadro, valor)."""
    if f <= keys[0][0]:
        return keys[0][1]
    for (f0, v0), (f1, v1) in zip(keys, keys[1:]):
        if f <= f1:
            t = (f - f0) / (f1 - f0)
            t = t * t * (3 - 2 * t)
            return v0 + (v1 - v0) * t
    return keys[-1][1]


if PROJECT == "arquitetura":
    # vista isométrica sem chão; 36 quadros: a requisição desce e acende cada camada
    floor.hide_render = True
    line.hide_render = True
    cam_d.type = "ORTHO"
    cam_d.ortho_scale = 3.6
    cam_d.dof.use_dof = False
    target = Vector((0, 0, 1.7))
    cam.location = target + Vector((1, -1.25, 0.95)).normalized() * 14
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.resolution_x, scene.render.resolution_y = 720, 540
    ARCH_FRAMES = 36
    frames = [0, 12, 24, 35] if PREVIEW else range(ARCH_FRAMES)
    for f in frames:
        pz = keyed(f, [(0, 2.6), (28, -1.0)])
        ANIM["packet"].location.z = pz
        for z, b in ANIM["plates"]:
            # a camada acende quando o pulso passa por ela e fica acesa: o caminho percorrido
            b.inputs["Emission Strength"].default_value = 0.28 * min(1, max(0, (z + 0.15 - pz) / 0.35))
        ANIM["db"].inputs["Emission Strength"].default_value = keyed(f, [(26, 0), (32, 0.5)])
        scene.render.filepath = f"{OUT}{sep}arquitetura{sep}f_{f:02d}.png"
        bpy.ops.render.render(write_still=True)
elif PROJECT == "mina":
    # sem chão e com fundo transparente, para pousar sobre o fundo da 404
    floor.hide_render = True
    line.hide_render = True
    scene.render.film_transparent = True
    scene.render.image_settings.color_mode = "RGBA"
    cam.location = (0, -9.5, 1.7)
    cam.rotation_euler = (Vector((0, 0, 1.7)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam_d.lens = 75
    cam_d.dof.use_dof = False
    scene.render.resolution_x = scene.render.resolution_y = 640
    shot(f"{OUT}{sep}mina.png", 0, 0)
elif PROJECT == "cofre":
    # a animação que a rolagem controla: o segredo gira, a manivela vira e a porta abre
    VAULT_FRAMES = 48
    cam.location = (1.1, -8.8, 2.3)
    cam.rotation_euler = (Vector((0.1, 0, 1.6)) - cam.location).to_track_quat("-Z", "Y").to_euler()
    cam_d.lens = 55
    cam_d.dof.aperture_fstop = 4
    scene.render.resolution_x, scene.render.resolution_y = 960, 640
    frames = [0, 16, 28, 47] if PREVIEW else range(VAULT_FRAMES)
    for f in frames:
        ANIM["dial"].rotation_euler.y = math.radians(keyed(f, [(0, 0), (6, 360), (10, 250), (14, 330)]))
        ANIM["wheel"].rotation_euler.y = math.radians(keyed(f, [(12, 0), (20, -100)]))
        ANIM["hinge"].rotation_euler.z = math.radians(keyed(f, [(18, 0), (44, -108)]))
        ANIM["lamp"].energy = keyed(f, [(18, 0), (32, 180)])
        scene.render.filepath = f"{OUT}{sep}cofre{sep}f_{f:02d}.png"
        bpy.ops.render.render(write_still=True)
elif PREVIEW:
    scene.render.resolution_x, scene.render.resolution_y = 1140, 600
    shot(f"{OUT}{sep}{PROJECT}-preview.png", 0, 0)
else:
    scene.render.resolution_x, scene.render.resolution_y = FRAME_W, FRAME_H
    for r, pitch in enumerate(PITCH):
        for c, yaw in enumerate(YAW):
            shot(f"{OUT}{sep}{PROJECT}{sep}r{r}_c{c:02d}.png", yaw, pitch)
print("OK", PROJECT)
