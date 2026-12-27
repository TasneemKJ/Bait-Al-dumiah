"""Three handcrafted bisque dolls, built from nothing and exported as lina.glb, noor.glb and sami.glb.

    blender -b --factory-startup -P build_dolls.py -- --out ./dolls            all three
    blender -b --factory-startup -P build_dolls.py -- --out ./dolls --doll noor   one of them
    blender -b --factory-startup -P build_dolls.py -- --out ./dolls --doll preview   only the picture, preview_dolls.png
    blender -b --factory-startup -P build_dolls.py -- --out public/dolls --game      the light dolls the game itself loads

Needs Blender 4.2 or later and nothing else: no pictures, no add-ons, no internet. In the Blender window: Scripting,
open this file, Run Script; the files land beside the .blend, or in your home folder.

What stands in each file (glTF is Y up, the doll looks along +Z, one unit is one metre, soles at 0):

    Lina                      empty, at her soles
      Torso                   bodice, band, collar, neck; pivot at the waist. Breathing: scale it, lift Head and arms.
        Dress                 pleated skirt, apron, needlework, lace; pivot at the waist, so it can sway (Sami: Overalls)
      Head                    pivot at the neck: turn and nod it here
        Eyes > EyeL, EyeR     glossy beads, each about its own middle: scale.y closes them
        Hair > PlaitL, PlaitR plaits swing from their roots (Lina)
        HairStrands           thousands of single hairs, each a thread of its own (PlaitLStrands and so on)
        HairSoft, PlaitLSoft  the loose hairs over the wool, see-through: set castShadow = false on these in three.js
        Glasses               two brass tori (Sami)
      LeftArm > LeftForearm   rotation 0 is the relaxed pose; left is the doll's own left, +X
      RightArm > RightForearm
      LeftLeg, RightLeg

`--game` writes the same dolls for src/render/doll-models.js instead: fewer and thicker hairs, meshes thinned with the
full doll's own normals laid over them, hands and shins as parts of their own, three shapes the face can take (blink,
smile, brow), and one small JSON a doll beside a handful of shared pictures. It leaves nothing out that is seen.

A .glb cannot carry Blender's node materials. So the weave, the wool, the lace and the painted face are node materials
here, Cycles bakes them into small pictures, and the shade in folds is baked into the vertex colours.
"""
import argparse
import base64
import json
import functools
import math
import os
import random
import shutil
import sys
import tempfile

import bmesh
import bpy
import numpy as np
from mathutils.kdtree import KDTree
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

TAU, sin, cos, pi, exp = math.tau, math.sin, math.cos, math.pi, math.exp

# ------------------------------------------------------------------------------------------------ measures and colours
# House units, Y up, Z towards the viewer. Shares of the doll's height were read off the reference picture; the head with its hair is
# a third of her (HEAD = 1.19 gives a 1 : 2.5 toddler). Everything is multiplied by SIZE at the very end.
SIZE = .90
WAIST, SEAM_AT, HEM, APRON_HEM, DEEP = .655, .682, .288, .326, .895       # the torso's pivot; where the skirt is gathered, and ends
SHOULDER, UPPER, FORE = (.135, .815, -.022), .158, .152
ARM_OUT, ELBOW, HAND_TURN = .54, (-.24, -.32), 1.30     # how far a resting arm hangs out; the elbow's bend, forward and inward; thumb to the front
LEG_X, KNEE, NECK = .098, .342, (0, .895, 0)
HEAD, HEAD_AT = 1.0, (0, 1.119, .028)     # the head's scale and middle; the tables below are in its own units
EYE, BEAD, LIPS = [.0755, -.0570], (.0390, .0335, .0116), -.1570     # a doll's `high` = how much higher the eyes sit
RULER = .1566                               # the tables' unit for the eyes. A doll's `eye` = the size of the opening, and the radius of the iris in it
PLEATS, GATHERS = 16, 22
# The lids' edge as both turnaround sheets draw it, from the outer corner over the top; 1 = RULER, outwards and up. The inner corner is round and
# sits lower than the outer one: that slant, not the size of the eye, is what makes the look open and sweet.
OPENING = [(.226, -.016), (.198, .043), (.152, .086), (.102, .114), (.050, .130), (0, .134), (-.050, .127), (-.100, .106), (-.142, .068),
           (-.174, .014), (-.197, -.040), (-.209, -.084), (-.192, -.109), (-.150, -.131), (-.100, -.150), (-.050, -.161), (0, -.165),
           (.050, -.162), (.100, -.149), (.150, -.119), (.195, -.072), (.220, -.040)]
# The mouth, measured the same way: the line where the lips meet dips a hair in the middle, falls a little towards the corners and runs on past the lips,
# dark to its end; the upper lip has two peaks, the lower one is short and full. Half of it, from the middle to the corner: distance out, height.
# A doll's `mouth` = how much lower the line sits, how much wider the lips are, how much taller the upper lip is.
SEAM = [(0, 0), (.035, .008), (.075, .013), (.115, .006), (.155, -.006), (.190, -.016), (.225, -.021), (.255, -.019), (.285, -.013)]
UPPER_LIP = [(0, .078), (.030, .085), (.060, .085), (.100, .073), (.135, .052), (.170, .029), (.203, .010), (.225, 0)]
LOWER_LIP = [(0, .120), (.055, .121), (.100, .109), (.140, .080), (.175, .042), (.200, .012), (.214, 0)]
# From the nose outwards, down is plus here; a doll's `brows` = how much lower they sit, and how thick they are.
BROW = [(.296, -.332), (.365, -.349), (.450, -.354), (.550, -.334), (.650, -.292), (.752, -.232)]
SPAN = .56                                  # the painted face covers this much, wide and high
LINEN_TILE, WOOL_TILE = .110, .16

DOLLS = {
    'lina': dict(dress='c68f83', trim='f4e9d8', hair='6b5a54', tie='ccae99', shoe='7a5a4b', seam='c58a7d',
                 petal='eba797', heart='e0a48c', leaf='b0a585', brow='a4745a', skin='f0ceb7',
                 wide=.950, cheeks=.0225, chin=1.0, nose=1.0, tip=1.0, wings=1.0, lift=.022, jaw=1., ears=(1.08, .167, -.042), eye=(.925, .0226), brows=(0, 1.16), mouth=(-.0033, 1.0, 1.18), sway=(.55, .4), sleeve=.128, narrow=.05, lean=.014),
    'noor': dict(dress='e3d7c7', trim='f9eeda', hair='907262', tie='e3cba6', shoe='7a5a4b', seam='c6b69e',
                 petal='ebb4ab', heart='f3e2bd', leaf='a1956a', brow='aa7a60', skin='f0ceb7',
                 wide=.945, cheeks=.0240, chin=.96, nose=1.0, tip=1.10, wings=.93, lift=.017, jaw=.48, ears=(1.16, .167, -.056), eye=(1.01, .0238), brows=(-.022, 1.12), mouth=(.0002, 1.0, 1.24), sway=(.70, 2.1), sleeve=.096, lean=.006),
    'sami': dict(dress='748391', shirt='dccfbd', trim='c3bba9', hair='584b46', shoe='664a3e', seam='b3b6b2',
                 mark='95a6b4', button='4c3b33', brow='7a5138', skin='ecc9b0',
                 wide=.962, cheeks=.0225, chin=1.04, nose=1.12, tip=1.14, wings=1.0, lift=.0065, jaw=.20, eye=(1.0, .0240), high=.0134, rise=.0095, brows=(-.084, 1.80), breath=.52, mouth=(.0008, 1.20, .94), sway=(.55, .4), ears=(1.20, .177, -.069), fore=.190),
}
GAME = None                                 # set by --game: whose light doll is being made
HAIRS, STEPS = dict(lina=(.138, 2.45), noor=(.092, 2.65), sami=(.125, 2.55)), 5    # the game's hair: this share of the single hairs, so much thicker, fewer joints
SOCK, BRASS, DARK = 'c4a68f', 'a08c74', '070606'

# The skull from crown to chin: height, half width, depth before, depth behind.
SKULL = [(.206, 0, 0, 0), (.197, .060, .058, .072), (.172, .106, .100, .120), (.130, .139, .133, .156),
         (.080, .156, .151, .176), (.020, .163, .161, .184), (-.045, .1655, .163, .178), (-.105, .1650, .163, .158),
         (-.148, .1560, .160, .126), (-.183, .1335, .150, .096), (-.2075, .0960, .126, .066), (-.2205, .0480, .082, .040),
         (-.2260, 0, 0, 0)]
# Hair guides, front to nape, each from the parting to where the hair is gathered (the other side is mirrored).
LINA = [[(-.004, .124, .140), (.046, .100, .136), (.088, .062, .119), (.128, .024, .090), (.158, -.016, .050), (.184, -.050, -.010), (.192, -.098, -.056)],
        [(-.004, .218, .096), (.080, .206, .093), (.158, .162, .074), (.207, .072, .026), (.222, -.004, -.026), (.202, -.082, -.070)],
        [(-.004, .263, .020), (.090, .253, .008), (.174, .191, -.014), (.220, .094, -.038), (.228, .000, -.060), (.204, -.082, -.076)],
        [(-.004, .188, -.148), (.085, .172, -.152), (.162, .117, -.142), (.206, .036, -.120), (.216, -.036, -.094), (.203, -.094, -.074)],
        [(-.004, .060, -.218), (.070, .034, -.216), (.136, -.012, -.188), (.180, -.050, -.146), (.200, -.076, -.108), (.202, -.090, -.086)],
        [(-.004, -.060, -.196), (.062, -.082, -.186), (.118, -.102, -.160), (.162, -.110, -.124), (.188, -.106, -.100), (.199, -.096, -.086)],
        [(-.004, -.164, -.122), (.052, -.170, -.118), (.100, -.160, -.110), (.144, -.140, -.106), (.176, -.120, -.092), (.194, -.102, -.084)]]
NOOR_TOP = [[(-.004, .120, .142), (.050, .102, .138), (.098, .076, .116), (.142, .056, .080), (.178, .060, .020), (.196, .076, -.040)],
            [(-.004, .220, .096), (.070, .211, .091), (.138, .184, .066), (.182, .138, .022), (.202, .108, -.022), (.206, .090, -.056)],
            [(-.004, .263, .020), (.078, .254, .006), (.150, .208, -.018), (.192, .150, -.044), (.206, .114, -.062), (.207, .094, -.070)],
            [(-.004, .196, -.140), (.074, .184, -.142), (.140, .162, -.134), (.182, .124, -.112), (.202, .102, -.092), (.207, .090, -.080)],
            [(-.004, .110, -.212), (.070, .104, -.210), (.136, .094, -.182), (.180, .086, -.138), (.200, .084, -.104), (.207, .084, -.082)]]
NOOR_LOW = [[(.140, .046, .084), (.160, .040, .058), (.180, .046, .020), (.194, .058, -.018), (.201, .068, -.046), (.206, .076, -.066)],
            [(.168, -.020, .016), (.182, .000, -.004), (.195, .024, -.028), (.206, .044, -.048), (.209, .062, -.062), (.208, .074, -.072)],
            [(.164, -.052, -.066), (.178, -.026, -.072), (.192, .006, -.078), (.204, .034, -.080), (.209, .056, -.078), (.208, .074, -.078)],
            [(.150, -.132, -.074), (.168, -.088, -.090), (.186, -.034, -.100), (.200, .018, -.100), (.207, .050, -.090), (.208, .073, -.082)],
            [(.112, -.158, -.086), (.146, -.112, -.106), (.170, -.052, -.122), (.194, .006, -.112), (.206, .046, -.094), (.208, .072, -.082)],
            [(-.004, -.156, -.116), (.056, -.118, -.152), (.114, -.056, -.174), (.166, .008, -.148), (.198, .048, -.108), (.208, .074, -.084)],
            [(-.004, -.030, -.212), (.062, .002, -.212), (.122, .034, -.190), (.170, .058, -.146), (.198, .070, -.108), (.208, .078, -.084)],
            [(-.004, .116, -.212), (.070, .106, -.208), (.136, .094, -.180), (.180, .086, -.136), (.200, .082, -.102), (.208, .081, -.084)]]
# Noor's loose curls on the forehead, drawn off her sheet: where each runs, seen from the front (right side, then left side as seen).
CURLED = {1: [[(.012, .098), (.036, .082), (.058, .062), (.068, .038), (.060, .018), (.040, .016), (.030, .032), (.038, .046), (.050, .042)],
              [(.074, .080), (.096, .062), (.106, .038), (.098, .012), (.106, -.010), (.126, -.012), (.132, .004)],
              [(.118, .050), (.138, .030), (.144, .004), (.136, -.020), (.146, -.040), (.160, -.036)]],
          -1: [[(.020, .096), (.040, .078), (.044, .054), (.058, .034), (.078, .034), (.088, .052), (.078, .064)],
               [(.066, .078), (.088, .058), (.090, .032), (.104, .012), (.124, .016), (.128, .032)],
               [(.110, .054), (.130, .036), (.132, .008), (.146, -.012), (.162, -.004)],
               [(.134, .024), (.150, .004), (.148, -.022), (.160, -.042), (.172, -.034)]]}
# Sami's hair falls from a parting above his left eye: the long side is swept over the brow, the short one down before the ear.
SAMI_LONG = [[(.085, .200, .070), (.088, .160, .106), (.080, .122, .128), (.058, .086, .140), (.030, .056, .148), (-.004, .034, .152)],
             [(.083, .216, .060), (.058, .206, .086), (.024, .168, .122), (-.012, .118, .142), (-.044, .076, .146), (-.084, .038, .140)],
             [(.078, .240, .042), (.014, .254, .058), (-.054, .218, .092), (-.104, .146, .114), (-.128, .076, .118), (-.142, .008, .108)],
             [(.074, .250, .020), (-.014, .276, .028), (-.098, .240, .044), (-.158, .150, .054), (-.172, .052, .044), (-.173, -.038, .016)],
             [(.070, .252, .004), (-.020, .279, .008), (-.106, .238, .018), (-.170, .142, .016), (-.182, .034, -.006), (-.174, -.098, -.040)],
             [(.066, .254, -.012), (-.022, .278, -.018), (-.112, .230, -.018), (-.176, .132, -.030), (-.192, .036, -.046), (-.186, -.040, -.066)],
             [(.062, .254, -.035), (-.022, .268, -.050), (-.110, .214, -.068), (-.172, .112, -.084), (-.184, .012, -.108), (-.166, -.088, -.114)],
             [(.060, .250, -.050), (-.016, .258, -.082), (-.102, .196, -.120), (-.164, .080, -.134), (-.178, -.044, -.096), (-.156, -.146, -.066)],
             [(.058, .248, -.060), (-.006, .246, -.106), (-.070, .180, -.162), (-.114, .054, -.184), (-.122, -.082, -.146), (-.108, -.194, -.086)],
             [(.052, .242, -.075), (.024, .222, -.140), (.012, .146, -.194), (.006, .014, -.212), (.006, -.108, -.180), (.010, -.186, -.112)]]
SAMI_SHORT = [[(.089, .198, .070), (.095, .160, .104), (.102, .118, .120), (.115, .076, .118), (.132, .040, .106), (.150, .008, .080)],
              [(.088, .214, .056), (.118, .194, .074), (.140, .142, .086), (.157, .084, .070), (.169, .028, .038), (.172, -.032, .012)],
              [(.084, .230, .040), (.126, .214, .046), (.164, .158, .046), (.179, .086, .030), (.181, -.002, -.006), (.174, -.098, -.040)],
              [(.080, .242, .022), (.128, .228, .016), (.174, .166, .000), (.190, .092, -.024), (.192, .026, -.046), (.186, -.040, -.066)],
              [(.074, .250, .000), (.126, .230, -.018), (.172, .162, -.050), (.184, .076, -.086), (.184, -.004, -.110), (.166, -.088, -.114)],
              [(.066, .250, -.030), (.110, .230, -.066), (.154, .156, -.108), (.174, .050, -.124), (.176, -.054, -.092), (.156, -.146, -.066)],
              [(.060, .248, -.054), (.086, .228, -.104), (.112, .150, -.158), (.122, .026, -.180), (.122, -.090, -.146), (.108, -.194, -.086)],
              [(.052, .242, -.075), (.040, .222, -.138), (.012, .146, -.194), (-.006, .014, -.212), (-.008, -.108, -.180), (-.010, -.186, -.112)]]
CURLS = [(.014, .128, .156, .038), (.042, .122, .154, .044), (.070, .108, .146, .046), (.098, .086, .130, .054), (.122, .060, .108, .070),
         (.144, .030, .084, .092), (.162, .002, .056, .108), (.176, -.018, .030, .112), (.186, -.030, .004, .100)]


# ------------------------------------------------------------------------------------------------------- small helpers
def clamp(x, a=0., b=1.):
    return max(a, min(b, x))


def ease(a, b, x):
    t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)


def power(x, p):
    return max(0., x) ** p


def bump(x, y, sx, sy):
    return exp(-(x / sx) ** 2 - (y / sy) ** 2)


def rgb(code):
    """A colour as people write it (sRGB hex) as light (linear), which is what glTF vertex colours are."""
    c = np.array([int(code[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def spline(points):
    """A smooth curve through every point; t runs from 0 to 1."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    n = len(points) - 1

    def at(t):
        f = clamp(t) * n
        i = min(n - 1, int(f))
        u = f - i
        a, b, c, d = p[i:i + 4]
        return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
    return at


def curve(points, soft=.03):
    """A line through the given points without a corner, for whole columns of numbers; it ends where the points end."""
    p = np.array(points, float)
    g = np.linspace(p[0, 0], p[-1, 0], 401)
    line, reach = np.interp(g, *p.T), max(1, int(soft * 400))
    bell = np.exp(-(np.arange(-3 * reach, 3 * reach + 1) / reach) ** 2 / 2)
    line = np.convolve(np.pad(line, 3 * reach, 'reflect', reflect_type='odd'), bell / bell.sum(), 'valid')
    return lambda x: np.interp(x, g, line)


def comb(guides, side=1):
    """Hair guides as one sheet: k runs across the head, t from root to tip."""
    curves = [spline([(x * side * (.97 - .09 * ease(.02, .12, y)), y * (.90 - .11 * ease(.10, .24, y) if y > 0 else 1),
                       z * (1 - .20 * ease(.12, .22, y)) if z > 0 else z) for x, y, z in g]) for g in guides]
    n = len(curves)

    def at(k, t):
        f = clamp(k) * (n - 1)
        i = min(n - 2, int(f))
        u = f - i
        a, b, c, d = (curves[clamp(j, 0, n - 1)](t) for j in (i - 1, i, i + 1, i + 2))
        return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)
    return at


def unit(v):
    return v / max(1e-9, float(np.linalg.norm(v)))


class Part:
    """Points, quads, their cloth coordinates and dyes, gathered before they become a Blender mesh."""

    def __init__(self):
        self.v, self.f, self.uv, self.c, self.m, self.n = [], [], [], [], [], {}

    def grid(self, cols, rows, at, mat, dye, uv=(1, 1), wrap=False, shade=None, along=None):
        """A sheet of quads: at(u, v) gives its points, v runs down; `wrap` closes it into a cylinder; `along(u, v)` moves its columns."""
        along = along or (lambda u, v: u)
        n0, w = len(self.v), cols if wrap else cols + 1
        for j in range(rows + 1):
            for i in range(w):
                u, v = along(i / cols, j / rows), j / rows
                self.v.append(at(u, v))
                k = shade(u, v) if shade else 1
                self.c.append(dye * k if mat != 'linen' else dye * k ** (1 + (.45 if dye[1] < dye[0] * .7 else .35 if dye[2] > dye[0] else 1.6) * (1 - np.asarray(dye) / max(dye))) * worn(self.v[-1]))
        for j in range(rows):
            for i in range(cols):
                a, b = n0 + j * w + i, n0 + j * w + (i + 1) % w
                self.f.append((a, a + w, b + w, b))
                q = [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
                self.uv.append([(along(s / cols, t / rows) * uv[0], (1 - t / rows) * uv[1]) for s, t in q])
                self.m.append(mat)
        return self

    def lock(self, path, wide, deep, dye, lies_on=(0, .02, -.01), segments=16, around=6, shade=None, twist=0., mat='wool',
             tile=WOOL_TILE, rough=0.):
        """A flat tapered tube along a path: a lock of hair, a strand, a cord. The fibres of the map run along it."""
        n0, long, before = len(self.v), 0., None
        for j in range(segments + 1):
            t = j / segments
            p, d = path(t), unit(path(min(1, t + .01)) - path(max(0, t - .01)))
            o = p - (lies_on(t) if callable(lies_on) else np.array(lies_on))
            o = unit(o - d * np.dot(o, d))
            s, w, h, k = np.cross(d, o), wide(t), deep(t), shade(t) if shade else 1
            long += 0 if before is None else float(np.linalg.norm(p - before))
            before = p
            for i in range(around):
                a = i / around * TAU
                f = 1 + rough * (.40 * sin(a * 3 + long * 260) + .35 * sin(a * 2 - long * 410 + 2) + .45 * sin(a * 5 + long * 730 + 4)) if rough else 1
                self.v.append(p + (s * cos(a) * w + o * sin(a) * h) * f)
                self.c.append(dye * k * (.26 + .74 * ease(-.35, .95, sin(a))))
            if j:
                for i in range(around):
                    a, b = n0 + (j - 1) * around + i, n0 + (j - 1) * around + (i + 1) % around
                    self.f.append((a, a + around, b + around, b))
                    x, y = (last / tile * twist, last / tile), (long / tile * twist, long / tile)
                    self.uv.append([(i / around + x[0], x[1]), (i / around + y[0], y[1]),
                                    ((i + 1) / around + y[0], y[1]), ((i + 1) / around + x[0], x[1])])
                    self.m.append(mat)
            last = long
        return self

    def strip(self, path, wide, dye, lies_on, which, segments=14, lift=.22, shade=None, mat='lock'):
        """A slightly arched ribbon that carries a picture of a loose lock: this is what makes the hair soft."""
        n0 = len(self.v)
        for j in range(segments + 1):
            t = j / segments
            p, d = path(t), unit(path(min(1, t + .02)) - path(max(0, t - .02)))
            o = p - (lies_on(t) if callable(lies_on) else np.array(lies_on))
            o = unit(o - d * np.dot(o, d))
            s, w = np.cross(o, d), wide(t)
            for k in (-1, 0, 1):
                self.v.append(p + s * k * w + o * (lift * w * (1 - k * k)))
                self.c.append(np.clip(dye * (shade(t) if shade else 1), 0, 1))
            if j:
                for i in (0, 1):
                    a = n0 + (j - 1) * 3 + i
                    self.f.append((a, a + 3, a + 4, a + 1))
                    q = [(i, j - 1), (i, j), (i + 1, j), (i + 1, j - 1)]
                    self.uv.append([((which % 4 + .02 + x * .48) / 4, y / segments) for x, y in q])
                    self.m.append(mat)
        return self

    def face_out(self, start, middle):
        """Turns the quads added since `start` so that they look away from `middle`."""
        q = self.f[start:]
        a, b, c = (np.array([self.v[f[i]] for f in q]) for i in (0, 1, 2))
        if np.sum(np.cross(b - a, c - a) * (a - middle)) < 0:
            self.f[start:], self.uv[start:] = [f[::-1] for f in q], [u[::-1] for u in self.uv[start:]]

    def stitches(self, sewn):
        """Each stitch is a small raised grain of thread lying on the cloth."""
        for a, b, out, wide, dye in sewn:
            along, n0 = b - a, len(self.v)
            side, mid = unit(np.cross(out, along)), (a + b) / 2
            if GAME and np.linalg.norm(along) < wide * 2.2:                     # a knot
                for p, k in ((a - side * wide, .70), (b - side * wide, .70), (b + side * wide, .70), (a + side * wide, .70), (mid + out * wide * 1.1, 1.1)):
                    self.v.append(p)
                    self.c.append(dye * k)
                for k in range(4):
                    self.f.append((n0 + k, n0 + (k + 1) % 4, n0 + 4))
                    self.uv.append([(0, 0)] * 3)
                    self.m.append('thread')
                continue
            if GAME:                                                            # a small ridge, open below
                for t, r in ((-.5, .35), (0, 1), (.5, .35)):
                    for k in (-1, 0, 1):
                        self.v.append(mid + along * t + side * k * wide * r + out * (wide * (1.1 if k == 0 else .1) * r))
                        self.c.append(dye * (1 if k == 0 else .74))
                for j in (0, 3):
                    for k in (0, 1):
                        self.f.append((n0 + j + k, n0 + j + k + 3, n0 + j + k + 4, n0 + j + k + 1))
                        self.uv.append([(0, 0)] * 4)
                        self.m.append('thread')
                continue
            for t, r in ((-.5, .2), (-.26, .92), (.26, .92), (.5, .2)):
                for k in range(4):
                    q = (k + .5) / 4 * TAU
                    self.v.append(mid + along * t + side * cos(q) * wide * r +
                                  out * (sin(q) * wide * r * .75 + wide * .35 * (1 - 4 * t * t)))
                    self.c.append(dye * (.78 + .22 * max(0, sin(q))))
            for j in range(3):
                for k in range(4):
                    p, q = n0 + j * 4 + k, n0 + j * 4 + (k + 1) % 4
                    self.f.append((p, q, q + 4, p + 4))
                    self.uv.append([(0, 0)] * 4)
                    self.m.append('thread')
        return self

    def move(self, matrix, start=0):
        """Turns and shifts everything added since `start`."""
        m = np.array(matrix)
        for i in range(start, len(self.v)):
            self.v[i] = m[:3, :3] @ np.asarray(self.v[i]) + m[:3, 3]
            if i in self.n:
                self.n[i] = unit(m[:3, :3] @ self.n[i])
        return self


# --------------------------------------------------------------------------- needlework: at(s, t) is a place on the cloth
def sew(at, s0, t0, s1, t1, wide, dye):
    e, s, t = .002, (s0 + s1) / 2, (t0 + t1) / 2
    out = np.cross(at(s + e, t) - at(s - e, t), at(s, t + e) - at(s, t - e))
    return at(s0, t0), at(s1, t1), unit(out), wide, dye


CROSS = [False, .0046]                      # Noor's flowers are sewn in crosses on the threads of the cloth, Lina's in long flat threads


def knot(at, s, t, dye, size=None):
    w = (size or CROSS[1]) * .52
    return sew(at, s - w * .85, t, s + w * .85, t, w, dye)


def flower(at, s, t, r, petals, dye, heart):
    """Noor's: round clusters of small crosses about a pale heart. Lina's: petals of long flat threads that meet in the middle."""
    if CROSS[0]:
        if petals < 6:                                                          # a bud: five crosses close together
            return [knot(at, s + cos(i / 5 * TAU + .3) * r * .52, t + sin(i / 5 * TAU + .3) * r * .52, dye * (.84 + .10 * (i % 3)), r * .74) for i in range(5)] + [knot(at, s, t, heart, r * .5)]
        out, size = [knot(at, s + cos(i / 4 * TAU) * r * .13, t + sin(i / 4 * TAU) * r * .13, heart, r * .17) for i in range(4)], r * .282
        for i in range(petals):
            a = i / petals * TAU + pi / 2
            for far, side, tone in ((.43, 0, 1.16), (.62, -.115, 1.05), (.62, .115, 1.0), (.82, -.125, .94), (.82, .125, .88), (.97, 0, .98)):
                out.append(knot(at, s + (cos(a) * far - sin(a) * side) * r, t + (sin(a) * far + cos(a) * side) * r, dye * tone, size))
        return out
    out, broad = [], r * 1.42 / petals
    for i in range(petals):                                                     # two threads side by side and a paler one along the top: a round-ended petal, cloth between it and the next
        a, tall = (i + .5) / petals * TAU, 1 - .10 * (i % 2)
        x, y = cos(a), sin(a)
        for k in (-1, 1, 0):
            near, far, off = (.13, .93 * tall, k * broad * .60) if k else (.24, 1.0 * tall, 0)
            out.append(sew(at, s + x * r * near - y * off * .55, t + y * r * near + x * off * .55, s + x * r * far - y * off * .8, t + y * r * far + x * off * .8,
                           broad * (.74 if k else .60), dye * ((.80, 1.34, .94)[k + 1])))
    return out + [knot(at, s, t, heart, r * .15)]


def leaf_sewn(at, x, y, angle, long, dye):
    """Broad in the middle, coming to a point; `angle` in degrees from the right."""
    a, out = math.radians(angle), []
    if CROSS[0]:
        rows, step = (1, 2, 3, 3, 2, 1), long / 6
        for j, broad in enumerate(rows):
            for k in range(broad):
                q, h = (j + .5) * step, (k - (broad - 1) / 2) * step * .95
                out.append(knot(at, x + cos(a) * q - sin(a) * h, y + sin(a) * q + cos(a) * h, dye * (.80 + .16 * ((j + k * 2) % 3)), step))
        return out
    for k in (-1, 1, 0):                                                        # three flat threads side by side
        h, far = k * long * .155, long * (1 if k == 0 else .80)
        out.append(sew(at, x + cos(a) * long * .06 - sin(a) * h * .4, y + sin(a) * long * .06 + cos(a) * h * .4,
                       x + cos(a) * far - sin(a) * h, y + sin(a) * far + cos(a) * h, long * .135, dye * ((.86, 1.10, .96)[k + 1])))
    return out


def twig(at, k, path, leaves, buds, ink):
    """A sewn stem through `path`, `leaves` = (x, y, angle, length), `buds` = (x, y, size, petals); k = -1 sews its mirror image."""
    leaf, petal, heart = ink
    way = spline([(k * x, y, 0) for x, y in path])
    n = max(2, round(sum(math.dist(a, b) for a, b in zip(path, path[1:])) / (.0042 if CROSS[0] else .011)))
    dots = [way(i / n)[:2] for i in range(n + 1)]
    out = [knot(at, *p, leaf * (.78 + .12 * (i % 3)), .0042) for i, p in enumerate(dots)] if CROSS[0] else [sew(at, *a, *b, .0017, leaf * .88) for a, b in zip(dots, dots[1:])]
    for x, y, angle, long in leaves:
        out += leaf_sewn(at, k * x, y, angle if k > 0 else 180 - angle, long, leaf)
    for x, y, r, petals in buds:
        out += flower(at, k * x, y, r, petals, petal, heart)
    return out


def running(at, a, b, count, wide, dye):
    step = (b - a) / count
    return [sew(at, a + step * i, 0, a + step * (i + .56), 0, wide, dye) for i in range(count)]


def crochet(at, a, b, count, high, wide, dye):
    """An openwork chain: loops one can see the cloth through."""
    step = (b - a) / count
    return [sew(at, a + step * (i + .5 - .53 * s), 0, a + step * (i + .5 - .06 * s), k * high, wide, dye * (1 if k > 0 else .92)) for i in range(count) for k in (-1, 1) for s in (-1, 1)]


# --------------------------------------------------------------------------------- node materials, written as arithmetic
class Node:
    """A number flowing through a node tree. `a * b + sin(c)` builds the Math nodes for it."""
    tree = None

    def __init__(self, socket):
        self.socket = socket

    @staticmethod
    def math(op, *values):
        n = Node.tree.nodes.new('ShaderNodeMath')
        n.operation = op
        for slot, value in zip(n.inputs, values):
            if isinstance(value, Node):
                Node.tree.links.new(value.socket, slot)
            else:
                slot.default_value = value
        return Node(n.outputs[0])

    def __add__(self, o): return Node.math('ADD', self, o)
    def __radd__(self, o): return Node.math('ADD', o, self)
    def __sub__(self, o): return Node.math('SUBTRACT', self, o)
    def __rsub__(self, o): return Node.math('SUBTRACT', o, self)
    def __mul__(self, o): return Node.math('MULTIPLY', self, o)
    def __rmul__(self, o): return Node.math('MULTIPLY', o, self)
    def __truediv__(self, o): return Node.math('DIVIDE', self, o)
    def __pow__(self, o): return Node.math('POWER', self, o)
    def __gt__(self, o): return Node.math('GREATER_THAN', self, o)
    def __lt__(self, o): return Node.math('LESS_THAN', self, o)


def n_sin(x): return Node.math('SINE', x)
def n_abs(x): return Node.math('ABSOLUTE', x)
def n_max(a, b): return Node.math('MAXIMUM', a, b)
def n_exp(x): return Node.math('EXPONENT', x)
def n_floor(x): return Node.math('FLOOR', x)
def n_pick(yes, a, b): return yes * a + (1 - yes) * b
def n_bump(x, y, sx, sy): return n_exp(0 - (x / sx) ** 2 - (y / sy) ** 2)


def n_ease(a, b, x):
    t = Node.math('MINIMUM', n_max((x - a) / (b - a), 0.), 1.)
    return t * t * (3 - 2 * t)


def n_mix(k, a, b):
    """Blends two colours (three numbers each) by k."""
    return [p + (q - p) * k for p, q in zip(a, b)]


def n_colour(three):
    n = Node.tree.nodes.new('ShaderNodeCombineColor')
    for slot, value in zip(n.inputs, three):
        if isinstance(value, Node):
            Node.tree.links.new(value.socket, slot)
        else:
            slot.default_value = float(value)
    return n.outputs[0]


def weave(u, v, threads=34):
    """Washed linen: fine threads over one and under one, some thicker than others, each crossing dyed a little unlike the next.
    Whole numbers of waves, so the tile repeats."""
    x, y = u * threads + .16 * n_sin(v * TAU * 3), v * threads + .16 * n_sin(u * TAU * 2 + 1)
    fx, fy = x - n_floor(x), y - n_floor(y)
    over = n_abs(Node.math('PINGPONG', n_floor(x) + n_floor(y), 1.))
    round_x, round_y = n_sin(fx * pi) ** .7, n_sin(fy * pi) ** .7
    warp = round_x * n_pick(over, .62 + .38 * round_y, .42)
    weft = round_y * n_pick(over, .42, .62 + .38 * round_x)

    def streak(along, across, seed):                                            # a thick thread shows for a while, then goes under
        thread = n_sin(n_floor(across) * 2.39 + seed) * n_sin(n_floor(across) * 5.13 + seed * 2)
        return thread * (.55 + .45 * n_sin(along * TAU * 2 + n_floor(across) * 1.9 + seed))
    slub = .040 * streak(u * 2, y, 1.) + .032 * streak(v * 3, x, 2.5)

    def streaks(along, across):                                                 # washed-out dashes that run with the threads
        return sum(n_sin(across * TAU * many + 1.7 * n_sin(along * TAU * long + many) + many * 1.3) * n_sin(along * TAU * (long + 1) + many * 2.1 + 1.2 * n_sin(across * TAU * 5 + long))
                   for many, long in ((13, 2), (19, 3), (29, 1)))
    dash = streaks(u, v) * .62 + streaks(v, u) * .45
    cross = n_sin(n_floor(x) * 12.99 + n_floor(y) * 78.23) * 91.7
    fleck = cross - n_floor(cross) - .5                                         # no two crossings take the dye alike: this hides the tile
    height = n_max(warp, weft)
    grain = streaks(u * 2, v * 3) + streaks(v * 2, u * 3 + .37)                # yarn spun thick and thin: short dashes along both threads
    return .62 * height + .9 * slub + .24 * fleck, .815 + .160 * height + 1.9 * slub + .185 * fleck + .062 * dash + .062 * grain


def worn(p):
    """Washed and handled linen is paler here and darker there, in soft patches of every size."""
    x, y, z = p
    q = sin(x * 31 + 1.9 * sin(y * 23 + 1) + z * 17) + .8 * sin(y * 47 - 2.1 * sin(x * 29 + z * 19) + 2) + .6 * sin((x + y) * 83 + 1.5 * sin(z * 61 + y * 37)) + .5 * sin(y * 131 + 2 * sin(x * 97))
    return 1.02 + .042 * q


def fibres(wide, high, strands, seed, loops):
    """Paints wool fibre by fibre, nearest on top: tone, which way each faces, and where there is nothing."""
    r, y = np.random.default_rng(seed), np.arange(high)
    top, tone, face = np.full((high, wide), -9.), np.full((high, wide), .62), np.zeros((high, wide))
    for x, thick, depth, light, wave, begin, end in strands(r):
        line = x + sum(a * np.sin(TAU * n * y / high + p) for n, a, p in wave)
        for k in range(-math.ceil(thick) - 1, math.ceil(thick) + 2):
            col = np.floor(line).astype(int) + k
            d = (col + .5 - line) / thick
            on = (np.abs(d) < 1) & (y >= begin * high) & (y < end * high)
            if not loops:
                on &= (col >= 0) & (col < wide)
            rows, cols = y[on], col[on] % wide
            round_ = np.sqrt(1 - d[on] ** 2)
            front = depth + round_ * .15 > top[rows, cols]
            rows, cols, round_, d = rows[front], cols[front], round_[front], d[on][front]
            top[rows, cols], face[rows, cols] = depth + round_ * .15, d
            tone[rows, cols] = light * (.52 + .48 * round_) * (.60 + .48 * depth)
    return tone, face, (top > -9).astype(float)


def halve(a):
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def wool_pictures(bakery):
    """One seamless piece of combed wool for plaits, curls and the cap; four loose locks with frayed edges, side by side."""
    def combed(r):
        for _ in range(2300):
            clump = r.integers(0, 24)
            wave = [(2, 9 + 3 * sin(clump * 2.1), clump * 1.7), (r.integers(2, 6), r.uniform(6, 24), r.uniform(0, 6)), (r.integers(7, 18), r.uniform(1, 4.5), r.uniform(0, 6))]
            yield (clump * 1024 / 24 + r.normal(21, 24), r.uniform(1.0, 2.0), r.random(), r.uniform(.66, 1.42), wave, 0, 1)
    tone, face, _ = fibres(1024, 1024, combed, 5, True)
    px = np.ones((512, 512, 4))
    px[..., :3] = np.clip(halve(tone), 0, 1)[..., None]
    bakery.images['wool'] = bakery.picture('wool', px, 'JPEG')
    px[..., 0], px[..., 1] = .5 + .36 * halve(face), .5
    px[..., 2] = .5 + .5 * np.sqrt(np.clip(1 - (px[..., 0] * 2 - 1) ** 2, 0, 1))
    bakery.images['wool-relief'] = bakery.picture('wool-relief', px, 'JPEG', 'Non-Color')
    parts = []
    for i in range(4):
        def loose(r):
            for n in range(190):
                x = r.normal(0, .15 if n < 140 else .25)
                wave = [(1, r.normal(9, 3), i * 1.3), (2, r.normal(6, 3), i * 2.1 + .4), (r.integers(3, 9), r.uniform(1, 6), r.uniform(0, 6))]
                yield (128 + np.clip(x, -.42, .42) * 256, r.uniform(1.4, 2.4), r.random(), r.uniform(.62, 1.42), wave,
                       max(0, r.normal(.0, .03)), min(1, r.normal(.86 - abs(x) * .7, .12)))
        parts.append([halve(q) for q in fibres(256, 1024, loose, 40 + i, False)])
    px = np.ones((512, 512, 4))
    px[..., :3], px[..., 3] = np.clip(np.hstack([p[0] for p in parts]), 0, 1)[..., None], np.hstack([p[2] for p in parts])
    bakery.images['lock'] = bakery.picture('lock', px)
    px[..., 0], px[..., 1], px[..., 3] = .5 + .36 * np.hstack([p[1] for p in parts]), .5, 1
    px[..., 2] = .5 + .5 * np.sqrt(np.clip(1 - (px[..., 0] * 2 - 1) ** 2, 0, 1))
    bakery.images['lock-relief'] = bakery.picture('lock-relief', px, 'JPEG', 'Non-Color')


def loose_pictures(bakery):
    """Two pictures with clear ground: four soft wisps side by side, and a tuft of down."""
    parts = []
    for i in range(4):
        def wisp(r):
            for _ in range(96):
                x = r.normal(0, .17)
                wave = [(1, r.normal(10, 8), i * 1.3), (2, r.normal(0, 7), r.uniform(0, 6))]
                yield 128 + np.clip(x, -.40, .40) * 256, r.uniform(1.3, 2.4), r.random(), r.uniform(.72, 1.42), wave, max(0, r.normal(.02, .05)), np.clip(r.normal(.84 - abs(x) * .6, .16), .25, 1)
        parts.append([halve(q) for q in fibres(256, 1024, wisp, 90 + i, False)])
    px = np.ones((512, 512, 4))
    px[..., :3], px[..., 3] = np.clip(np.hstack([p[0] for p in parts]), 0, 1)[..., None], np.hstack([p[2] for p in parts])
    bakery.images['wisp'] = bakery.picture('wisp', px)

    def down(r):                                                                # a tuft of short hairs, rooted along the lower edge
        for _ in range(30):
            lean = r.normal(0, 70)
            yield r.uniform(60, 964), r.uniform(1.8, 3.2), r.random(), r.uniform(.95, 1.5), [(.25, lean, 0), (r.uniform(.5, 1.6), r.uniform(4, 26), r.uniform(0, 6))], 0, np.clip(r.normal(.55, .22), .2, 1)
    tone, _, solid = fibres(1024, 512, down, 64, False)
    px = np.ones((256, 512, 4))
    px[..., :3], px[..., 3] = np.clip(halve(np.where(solid > 0, tone, 1.)), 0, 1)[..., None], halve(solid) * (1 - .8 * np.linspace(0, 1, 256)[:, None] ** 2)
    bakery.images['down'] = bakery.picture('down', px)

    def spun(r):                                                                # the halo: many very fine crimped hairs, few of them long
        for _ in range(44):
            yield r.uniform(60, 964), r.uniform(1.2, 2.0), r.random(), r.uniform(.95, 1.35), [(.25, r.normal(0, 90), 0), (r.uniform(.8, 2.6), r.uniform(5, 24), r.uniform(0, 6))], 0, np.clip(.25 + r.exponential(.28), .2, 1)
    tone, _, solid = fibres(1024, 512, spun, 77, False)
    px, edge = np.ones((256, 512, 4)), np.clip(np.minimum(np.arange(512), np.arange(512)[::-1]) / 50, 0, 1)
    px[..., :3], px[..., 3] = np.clip(halve(np.where(solid > 0, tone, 1.)), 0, 1)[..., None], .70 * halve(solid) * (np.clip(np.linspace(0, 5, 256), 0, 1) * (1 - np.linspace(0, 1, 256) ** 1.6))[:, None] * edge
    bakery.images['halo'] = bakery.picture('halo', px)


def hide(u, v):
    """Old leather: a fine pebble, soft worn patches, a few creases."""
    def cloud(scale, detail):
        n, c = Node.tree.nodes.new('ShaderNodeTexNoise'), n_colour((u, v, 0.))
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, detail
        Node.tree.links.new(c, n.inputs['Vector'])
        return Node(n.outputs[0])
    pebble, worn = cloud(60, 2), cloud(5, 4)
    return pebble * .5 + worn, .62 + .52 * n_ease(.34, .68, worn) * (.8 + .4 * pebble)


def crocheted(size=256, seed=5):
    """One scallop of crocheted lace, u across and v up from the edge: nubs of yarn in rows and in rings round a small flower of holes."""
    n, r = size * 2, np.random.default_rng(seed)
    x, y = np.meshgrid((np.arange(n) + .5) / n, (np.arange(n) + .5) / n)
    edge = lambda u: .24 - .19 * np.abs(np.sin(pi * u)) ** .8                   # the scallop hangs lowest in its middle
    middle, holes = (.5, .43), [(.5 + .165 * np.cos(a), .43 + .165 * np.sin(a), a) for a in np.arange(5) * 2 * pi / 5 + pi / 2]
    holes += [(.0, .52, pi / 2), (1., .52, pi / 2)]
    nubs = [((i + .5 * (j % 2)) / 13, .97 - j * .062, 0) for j in range(4) for i in range(14)]          # the band it hangs from
    nubs += [(u, edge(u) + d, pi / 2 * np.cos(pi * u)) for d in (.012, .078) for u in (np.arange(17) + .5) / 17]
    nubs += [(.5 + k * np.cos(a), .43 + k * np.sin(a), a + pi / 2) for k, m in ((.0, 1), (.062, 5), (.255, 20), (.315, 24)) for a in (np.arange(m) + .5) * 2 * pi / m]
    nubs += [(hx + .082 * np.cos(q), hy + .082 * np.sin(q), q + pi / 2) for hx, hy, _ in holes for q in np.arange(9) * 2 * pi / 9]
    grid = [((i + .5 * (j % 2)) / 13, .10 + j * .062, 0) for j in range(12) for i in range(14)]
    nubs = grid + nubs
    high = np.full((n, n), -1.)
    for u, v, a in nubs:
        u, v, a = u + r.normal(0, .004), v + r.normal(0, .004), a + r.normal(0, .25)
        long, wide, top = r.uniform(.040, .050), r.uniform(.029, .036), r.uniform(.8, 1.)
        for shift in (-1, 0, 1):
            if -.1 < u + shift < 1.1:
                p, q = x - u - shift, y - v
                s, t = (p * np.cos(a) + q * np.sin(a)) / long, (q * np.cos(a) - p * np.sin(a)) / wide
                d = 1 - s * s - t * t
                high = np.maximum(high, np.where(d > 0, np.sqrt(np.maximum(d, 0)) * top + .10 * np.sin((s * 1.2 + t) * 9), -1.))
    solid = y > edge(x) - .012 + .016 * np.sin(x * 2 * pi * 17)                 # small picots along the edge
    for hx, hy, a in holes:
        p, q = x - hx, y - hy
        s, t = p * np.cos(a) + q * np.sin(a), q * np.cos(a) - p * np.sin(a)
        solid &= (s / .074) ** 2 + (t / (.054 + .17 * s)) ** 2 > 1               # teardrops, broad end outwards
    gy, gx = np.gradient(np.clip(high, -.25, 1.2))
    tone = np.clip(.80 + .22 * np.clip(high, 0, 1) + (gy * -.9 + gx * .5) * n / 256 * .55, .52, 1.08)
    half = lambda q: q.reshape(size, 2, size, 2).mean((1, 3))
    return half(tone), half(solid.astype(float))


def painted_face(d, x, y, z):
    """The painter's work on the front, plain bisque behind the ears, a little uneven everywhere."""
    front = n_ease(-.02, .03, z)
    skin = [float(c) for c in rgb(d['skin'])]
    noise = Node.tree.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 14
    fine = Node.tree.nodes.new('ShaderNodeTexNoise')
    fine.inputs['Scale'].default_value = 62
    mottle = (Node(noise.outputs[0]) - .5) * .05 + (Node(fine.outputs[0]) - .5) * .045 + 1
    tree, place = Node.tree, Node.tree.nodes.new('ShaderNodeCombineXYZ')
    for i, q in enumerate((x, y)):
        tree.links.new((q / SPAN + .5).socket, place.inputs[i])
    picture, parts = tree.nodes.new('ShaderNodeTexImage'), tree.nodes.new('ShaderNodeSeparateColor')
    picture.image, picture.interpolation, picture.extension = face_paint(d), 'Cubic', 'EXTEND'
    tree.links.new(place.outputs[0], picture.inputs[0])
    tree.links.new(picture.outputs[0], parts.inputs[0])
    return [mottle * (Node(parts.outputs[i]) * front + skin[i] * (1 - front)) for i in range(3)]


def face_paint(d, n=2048):
    """Painted the way doll makers do it: washes first, then the lids, single hairs for brows and lashes, last the lips.

    Everything is measured from the middle between the eyes in RULERs: a outwards, v down."""
    g = ((np.arange(n) + .5) / n - .5) * SPAN
    x, y = np.meshgrid(g, g)
    a, v, r = np.abs(x) / RULER, (EYE[1] - y) / RULER, np.random.default_rng(len(d['hair']) + int(d['hair'], 16))
    c, still = np.ones((n, n, 1)) * rgb(d['skin']), v - (d.get('high', 0) - d.get('rise', 0)) / RULER                         # still: where nose and cheeks are

    def over(k, colour):
        nonlocal c
        c = c * (1 - k[..., None]) + rgb(colour) * k[..., None]

    def spot(u, w, wide, high):
        return np.exp(-((a - u) / wide) ** 2 - ((still - w) / high) ** 2)

    def hair(points, thick, k, colour):
        """One stroke of a fine brush through three points, thin at its end, only where it is."""
        p = [np.array(q) for q in points]
        for s, e, w0, w1 in ((p[0], p[1], 1., .85), (p[1], p[2], .85, .25)):
            box = [np.array([min(s[i], e[i]) - .02, max(s[i], e[i]) + .02]) for i in (0, 1)]
            i, j = (np.clip((q * RULER / SPAN + .5) * n, 0, n).astype(int) for q in (box[0], EYE[1] / RULER - box[1][::-1]))
            gx, gv, q = g[i[0]:i[1]] / RULER, (EYE[1] - g[j[0]:j[1]]) / RULER, e - s
            gx, gv = np.meshgrid(gx, gv)
            f = np.clip(((gx - s[0]) * q[0] + (gv - s[1]) * q[1]) / (q @ q), 0, 1)
            far = np.hypot(gx - s[0] - f * q[0], gv - s[1] - f * q[1]) / (thick * (w0 + (w1 - w0) * f))
            m = (k * np.clip(1.5 - far, 0, 1))[..., None]
            c[j[0]:j[1], i[0]:i[1]] = c[j[0]:j[1], i[0]:i[1]] * (1 - m) + rgb(colour) * m
    # washes: rose on the cheeks in two coats, a breath of it on nose, chin and lids; the edge is never seen
    ends = glide(1.10, .98, a)
    over(.75 * glide(-.15, -.50, v) * np.exp(-(a / .36) ** 2), 'd6b8a4')          # the forehead takes the most light: a coat keeps it from going chalky
    over(.70 * spot(0, .94, .34, .15) + .45 * spot(.44, .88, .20, .16), 'ffd6b8')  # the chin and jaw take the least: paler there
    over(.40 * ends * spot(.80, .50, .16, .30), 'ffd2b8')
    over(.60 * ends * spot(.65, .53, .31, .26), 'fa9a7c')
    over(.10 * ends * spot(.64, .54, .19, .15), 'f0714f')
    over(.15 * ends * spot(.52, -.24, .26, .10), 'd08a68')
    over(.30 * spot(0, .04, .10, .15), 'c9a596')
    over(.32 * spot(.23, -.15, .12, .13), 'b5673f')                              # the hollow between the lid and the nose, and the one at the outer corner
    over(.40 * spot(.65, -.10, .10, .11), 'a45a38')
    # the lids: a pale roll, the crease above it as a soft copper line, a dark line at the lashes, a light wet edge below
    u, w = x / RULER, -(v - 0)
    u = np.abs(u) - EYE[0] / RULER
    ways = np.arctan2(w, u)
    out = np.hypot(u, w) - lid_edge(u, w) / RULER
    up = glide(-.30, .30, np.sin(ways + .12))
    outer = glide(-.9, .7, np.cos(ways))
    over(.10 * up * np.exp(-((out - .019) / .010) ** 2), 'f2d6c6')
    over(.56 * up * np.exp(-((out - .038) / .0095) ** 2), '9a563e')
    over(.44 * up * np.exp(-(np.clip(out - .043, 0, 1) / .105) ** 2) * glide(.010, .040, out), 'b0623c')
    over(.86 * up * np.exp(-(np.clip(out, 0, 1) / .0125) ** 2), '3a2015')
    over(.10 * (1 - up) * np.exp(-((out - .014) / .010) ** 2), 'f6d6c6')
    over(.55 * (1 - up) * np.exp(-(np.clip(out, 0, 1) / .005) ** 2), '7c4a36')
    over(.26 * (1 - up) * np.exp(-((out - .050) / .022) ** 2), 'b87458')
    # nose: a warm flush, as thin bisque lets light through; the shade under the ball and round the wings is orange, never grey; two small nostrils
    p, w = a / d['nose'], .134 + (still - .134) / d['nose']
    over(.30 * np.exp(-(p / .17) ** 2 - ((w - .315) / .075) ** 2), 'ea9c80')
    over(.85 * np.exp(-(p / .19) ** 4 - ((w - .366 + 1.6 * p * p) / .056) ** 2), 'ffc2a2')
    wing = np.hypot((p - .108 * d['wings']) / .068, (w - .312) / .064)
    over(.30 * np.exp(-((wing - 1.05) / .16) ** 2) * glide(.10, .15, p), 'cf7d5e')
    over(.72 * np.exp(-(((p - .072) / .023) ** 2 + ((w - .362 + .45 * (p - .072)) / .012) ** 2) ** 1.2), '8a3c28')
    # lips: the upper one darker, for it lies in its own shade; no outline
    drop, broad, tall = d['mouth']
    m = a / broad
    lift = (y - LIPS + drop) / RULER - MOUTH[0](m)
    high, low, inside = MOUTH[1](m) * tall * (m < .225), MOUTH[2](m) * (m < .214), glide(.254, .205, m)
    top, under = (glide(-.030, .034, high - lift) * (lift > 0) * (high > 0)), glide(-.036, .040, low + lift) * (lift <= 0) * (low > 0)
    over(.22 * np.exp(-((lift - high - .014) / .010) ** 2) * glide(.19, .09, m), 'fbe3d6')
    over(.76 * top * glide(0, .034, high), 'c24a38')
    over(.84 * under * glide(0, .050, low) * glide(.225, .13, m), 'ec6652')
    over(.36 * under * np.exp(-((lift + .012) / .018) ** 2), 'a03c30')                                      # it comes up out of the dark
    over(.50 * under * np.exp(-((m - .03) / .11) ** 2 - ((lift + .064) / .030) ** 2), 'f6b8a6')
    over(.55 * under * np.exp(-((x / RULER + .055) / .030) ** 2 - ((lift + .042) / .014) ** 2), 'ffe2d4')      # a small light on it, to the lamp's side
    over(.32 * np.exp(-((lift + low + .026) / .026) ** 2) * glide(.19, .06, m), 'a0644c')
    over(.26 * np.exp(-((lift - .010) / .018) ** 2) * glide(.20, .12, m), '9c5a4c')
    lines = sum(np.sin(x / RULER * k + q + 3 * lift) for k, q in ((61, .4), (97, 2.1), (143, 4.4))) / 3       # the lips' own fine lines
    c = c * (1 + .10 * lines * np.maximum(top, under))[..., None]
    over(.86 * inside * np.exp(-(lift / .0112) ** 2), '762417')
    over(.24 * np.exp(-((m - .244) / .028) ** 2 - ((lift - .002) / .026) ** 2), '94523d')                  # the small pit at each corner
    # brows: a breath of colour, then hair by hair, upright by the nose and lying down outwards
    spine = spline([(q, w + d['brows'][0]) for q, w in BROW])
    way = np.array([spine(q) for q in np.linspace(0, 1, 60)])
    small = np.zeros((n // 8, n // 8))
    for i, q in enumerate(way):
        small = np.maximum(small, np.exp(-(np.hypot(a[4::8, 4::8] - q[0], v[4::8, 4::8] - q[1]) / ((.046 - .026 * i / 59) * d['brows'][1])) ** 2) * glide(-.02, .30, i / 59))
    over(d.get('breath', .34) * np.clip(np.kron(small, np.ones((8, 8))), 0, 1), d['brow'])
    for side in (-1, 1):
        for i in range(300):
            f = r.random() ** 1.05
            (q, w), (q1, w1) = spine(f)[:2], spine(min(1, f + .05))[:2]
            along = math.atan2(w1 - w, q1 - q) if f < .95 else .62
            lean = along - (1.05 - .95 * f ** .6) + r.normal(0, .10)
            thick = (.038 - .025 * f) * d['brows'][1] * r.uniform(-1, 1) * (.50 + .50 * min(1, f * 4))
            long = r.uniform(.045, .075) * (1 - .25 * f)
            q, w = q - sin(along) * thick - .3 * long * cos(lean), w + cos(along) * thick - .3 * long * sin(lean)
            mid = (q + .55 * long * cos(lean), w + .55 * long * sin(lean))
            tip = (mid[0] + .50 * long * cos(lean + .28), mid[1] + .50 * long * sin(lean + .28))
            hair([(side * q, w), (side * mid[0], mid[1]), (side * tip[0], tip[1])], .0032, r.uniform(.20, .58) * (.35 + .65 * ease(-.02, .20, f)), d['brow'])
        for i in range(26):                                                     # lashes: a small fan at the outer corner, a few faint ones below
            top_, f = i < 14, (i % 14) / 13
            turn_ = (-.10 + 1.05 * f if top_ else -.62 - 1.15 * ((i - 14) / 11)) + r.normal(0, .03)
            edge = float(lid_edge(math.cos(turn_), math.sin(turn_))) / RULER
            long, lean = (r.uniform(.036, .054) * (1 - .45 * f), turn_ - .55 + .25 * f) if top_ else (r.uniform(.022, .036), turn_ + .30)
            root = np.array([EYE[0] / RULER + cos(turn_) * edge, -sin(turn_) * edge])
            mid = root + .55 * long * np.array([cos(lean), -sin(lean)])
            tip = mid + .50 * long * np.array([cos(lean + .5), -sin(lean + .5)])
            hair([(side * q[0], q[1]) for q in (root, mid, tip)], .0030 if top_ else .0022, .62 if top_ else .36, '4a2a1c')
    px = np.ones((n, n, 4), np.float32)
    px[..., :3] = np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, 1) ** (1 / 2.4) - .055)
    image = bpy.data.images.new('paint', n, n)
    image.pixels.foreach_set(px.ravel())
    image.update()
    image.pack()
    return image


def face_relief(d, x, y):
    """What is too fine for the mesh: the bisque's grain."""
    grain = Node.tree.nodes.new('ShaderNodeTexNoise')
    grain.inputs['Scale'].default_value = 420
    return .00010 * Node(grain.outputs[0])


class Bakery:
    """Turns node materials into pictures with Cycles."""

    def __init__(self, folder):
        self.folder, self.images = folder, {}
        s = bpy.context.scene
        s.render.engine = 'CYCLES'
        s.cycles.device, s.cycles.samples, s.cycles.use_denoising = 'CPU', 4, False
        s.render.threads_mode, s.render.threads = 'FIXED', 4                    # leaves the rest of the machine alone
        s.world = s.world or bpy.data.worlds.new('World')

    def bake(self, name, obj, size, colour=None, height=None, deep=.001, kind='JPEG'):
        """Bakes a colour, or the slope of a height, into a picture through the object's own UV map."""
        mat = bpy.data.materials.new('bake-' + name)
        mat.use_nodes = True
        Node.tree = tree = mat.node_tree
        tree.nodes.clear()
        out = tree.nodes.new('ShaderNodeOutputMaterial')
        if colour:
            glow = tree.nodes.new('ShaderNodeEmission')
            tree.links.new(n_colour(colour()), glow.inputs['Color'])
            tree.links.new(glow.outputs[0], out.inputs['Surface'])
        else:
            bsdf, relief = tree.nodes.new('ShaderNodeBsdfPrincipled'), tree.nodes.new('ShaderNodeBump')
            relief.inputs['Distance'].default_value = deep
            tree.links.new(height().socket, relief.inputs['Height'])
            tree.links.new(relief.outputs[0], bsdf.inputs['Normal'])
            tree.links.new(bsdf.outputs[0], out.inputs['Surface'])
        image = bpy.data.images.new(name, size, size, alpha=False)
        image.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'
        target = tree.nodes.new('ShaderNodeTexImage')
        target.image = image
        tree.nodes.active = target
        kept = [slot.material for slot in obj.material_slots]
        obj.data.materials.clear()
        obj.data.materials.append(mat)
        select([obj])
        bpy.ops.object.bake(type='EMIT' if colour else 'NORMAL', margin=8, use_clear=True)
        obj.data.materials.clear()
        for m in kept:
            obj.data.materials.append(m)
        bpy.data.materials.remove(mat)
        self.images[name] = self.keep(image, kind)
        return self.images[name]

    def keep(self, image, kind):
        """Through a file, so the exporter packs a small JPEG where no transparency is needed."""
        path = os.path.join(self.folder, image.name + ('.jpg' if kind == 'JPEG' else '.png'))
        image.filepath_raw, image.file_format = path, kind
        image.save()
        name, space = image.name, image.colorspace_settings.name
        bpy.data.images.remove(image)
        image = bpy.data.images.load(path)
        image.name, image.colorspace_settings.name = name, space
        return image

    def tile(self, name, pattern, deep, wide, size=512):
        """A repeating piece of stuff, baked from a flat square of that size: its colour and its slope."""
        bpy.ops.mesh.primitive_plane_add(size=wide)
        plane = bpy.context.object

        def place():
            n = Node.tree.nodes.new('ShaderNodeTexCoord')
            s = Node.tree.nodes.new('ShaderNodeSeparateXYZ')
            Node.tree.links.new(n.outputs['UV'], s.inputs[0])
            return Node(s.outputs[0]), Node(s.outputs[1])

        def tone():
            t = pattern(*place())[1]
            return [t, t * .985, t * .965]
        self.bake(name, plane, size, colour=tone)
        self.bake(name + '-relief', plane, size, height=lambda: pattern(*place())[0], deep=deep)
        bpy.data.objects.remove(plane)

    def lace(self, size=256):
        tone, solid = crocheted(size)
        out = np.ones((size, size, 4))
        out[..., :3], out[..., 3] = np.minimum(tone, 1)[..., None], solid > .5
        self.images['lace'] = self.picture('lace', out)

    def picture(self, name, px, kind='PNG', space='sRGB'):
        image = bpy.data.images.new(name, px.shape[1], px.shape[0], alpha=kind == 'PNG')
        image.colorspace_settings.name = space
        image.pixels.foreach_set(px.astype(np.float32).ravel())
        return self.keep(image, kind)


def pixels(image):
    px = np.empty(image.size[0] * image.size[1] * 4, np.float32)
    image.pixels.foreach_get(px)
    return px.reshape(image.size[1], image.size[0], 4)


def finished(name, rough, image=None, relief=None, slope=1., alpha=None, metal=0., coat=0., sheen=None):
    """The material that leaves with the doll: pictures only, multiplied by the vertex colours, which glTF understands."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
    dye = t.nodes.new('ShaderNodeVertexColor')
    dye.layer_name = 'Color'
    if image:
        pic, mix = t.nodes.new('ShaderNodeTexImage'), t.nodes.new('ShaderNodeMix')
        pic.image, mix.data_type, mix.blend_type = image, 'RGBA', 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1
        t.links.new(pic.outputs['Color'], mix.inputs['A'])
        t.links.new(dye.outputs['Color'], mix.inputs['B'])
        t.links.new(mix.outputs['Result'], b.inputs['Base Color'])
        if alpha == 'cut':                                                      # holes: glTF alphaMode MASK
            step = t.nodes.new('ShaderNodeMath')
            step.operation, step.inputs[1].default_value = 'GREATER_THAN', .5
            t.links.new(pic.outputs['Alpha'], step.inputs[0])
            t.links.new(step.outputs[0], b.inputs['Alpha'])
        elif alpha == 'soft':                                                   # single hairs: alphaMode BLEND
            t.links.new(pic.outputs['Alpha'], b.inputs['Alpha'])
            m.surface_render_method = 'BLENDED'
    else:
        t.links.new(dye.outputs['Color'], b.inputs['Base Color'])
    if relief:
        pic, slopes = t.nodes.new('ShaderNodeTexImage'), t.nodes.new('ShaderNodeNormalMap')
        pic.image, slopes.inputs['Strength'].default_value = relief, slope
        t.links.new(pic.outputs['Color'], slopes.inputs['Color'])
        t.links.new(slopes.outputs[0], b.inputs['Normal'])
    if coat:
        b.inputs['Coat Weight'].default_value, b.inputs['Coat Roughness'].default_value = coat, .06
    if sheen is not None:                                                       # fine fibres catching light at the rim
        b.inputs['Sheen Weight'].default_value, b.inputs['Sheen Roughness'].default_value = .5, .5
        b.inputs['Sheen Tint'].default_value = (*sheen, 1)
    m.use_backface_culling = name not in ('lace', 'flyaway', 'linen', 'lock')
    return m


# ------------------------------------------------------------------------------------------- from parts to Blender objects
def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]


def blender(p):
    """Y up, Z forward (as in Three.js) to Blender's Z up; the exporter turns it back."""
    return Vector((p[0], -p[2], p[1])) * SIZE


def to_object(part, name, pivot=(0, 0, 0), subsurf=0):
    """Makes the mesh about its pivot, then applies Subdivision Surface."""
    me = bpy.data.meshes.new(name)
    v = np.array(part.v, float) - np.array(pivot)
    me.from_pydata([tuple(blender(p)) for p in v], [], part.f)
    me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array([q for face in part.uv for q in face], np.float32).ravel())
    dye = np.ones((len(v), 4), np.float32)
    dye[:, :3] = part.c
    me.attributes.new('Dye', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', dye.ravel())
    names = sorted(set(part.m))
    for n in names:
        me.materials.append(MATERIALS[n])
    me.polygons.foreach_set('material_index', [names.index(n) for n in part.m])
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o['pivot'] = [float(q) for q in pivot]
    if subsurf:
        apply(o, 'SUBSURF', levels=subsurf, render_levels=subsurf)
    return o


def apply(o, kind, **settings):
    m = o.modifiers.new(kind.title(), kind)
    for key, value in settings.items():
        setattr(m, key, value)
    select([o])
    bpy.ops.object.modifier_apply(modifier=m.name)
    return o


def join(name, objects):
    select(objects)
    if len(objects) > 1:
        bpy.ops.object.join()
    o = bpy.context.object
    o.name = o.data.name = name
    return o


def hang(o, parent):
    """Sets an object at its pivot, as a child of another."""
    at = np.array(o['pivot'], float)
    o.parent = parent
    o.location = blender(at - (np.array(parent['pivot'], float) if parent else 0))
    del_keys.append(o)
    return o


def empty(name, pivot, parent=None):
    o = bpy.data.objects.new(name, None)
    o.empty_display_size = .05
    bpy.context.collection.objects.link(o)
    o['pivot'] = [float(q) for q in pivot]
    return hang(o, parent)


MATERIALS, del_keys, GLASS, FRAMES = {}, [], {}, {}


def in_head(p):
    return np.asarray(p) * HEAD + np.array(HEAD_AT)


def turn(x=0., y=0., z=0., at=(0, 0, 0), scale=1.):
    """A placement in doll space: turned about x, then y, then z, scaled, moved."""
    m = Matrix.Rotation(z, 4, 'Z') @ Matrix.Rotation(y, 4, 'Y') @ Matrix.Rotation(x, 4, 'X') @ Matrix.Scale(scale, 4)
    m.translation = Vector([float(q) for q in at])
    return m


HEAD_MATRIX = turn(at=HEAD_AT, scale=HEAD)


# ---------------------------------------------------------------------------------------------------------------- the head
FRONT, BACK = spline([(w, y, z) for y, w, z, _ in SKULL]), spline([(b, y, 0) for y, _, _, b in SKULL])
ROWS = np.array([FRONT(i / 600) for i in range(601)])[::-1]                     # by rising height, to look a row up


# The levels of the face. The side view of the owner's turnaround sheet was traced; this is the skull's own line down the middle,
# without nose and mouth: height above the eyes' line, depth behind the forehead. LEVELS holds the forms laid on it.
MOUTH = [curve(q) for q in (SEAM, UPPER_LIP, LOWER_LIP)]
LINE = np.array([(-.2235, -.0560), (-.2180, -.0440), (-.2120, -.0345), (-.2050, -.0300), (-.1950, -.0282), (-.1850, -.0272), (-.1650, -.0250),
                 (-.1350, -.0222), (-.1000, -.0195), (-.0560, -.0168), (-.0350, -.0118), (-.0150, -.0058), (.0050, -.0018), (.0250, 0),
                 (.0450, -.0012), (.0700, -.0080)])
LINE[:, 0] = np.where(LINE[:, 0] < -.17, -.17 + (LINE[:, 0] + .17) * .908, LINE[:, 0])            # a shorter chin
LEVELS = dict(chx=.1040, chy=-.1420, chs=.0500, socket=.0130, brow=.0020, pad=.0014, muz=.0140,
              muy=-.1420, muw=.0320, muu=.0165, mud=.0240, phil=.0013, lipw=.0400, uph=.0140, up=.0026, lo=.0042,
              part=.0020, corner=.0006, chin=.0010, chw=.0300, smile=.0008)
# The nose, measured on the three sheets from the front and the side: a round button that stands .022 out, turned up a little, cut in sharply
# underneath, with a small round wing on each side. Its root is at NOSE_ROOT; a doll's `nose` makes the whole of it larger or smaller, `tip`
# brings the button out, `wings` sets the two wings apart: Lina's is full and round, Noor's narrow and pert, Sami's stands out the most.
NOSE_ROOT, BUTTON, WING = -.078, (-.0208, .0196, .0205, .0190, .0226), (.0196, -.0262, .0090, .0070)
FOREHEAD = .166


def glide(a, b, x):
    """ease() for whole columns of numbers."""
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def middle_line(y):
    """The skull's depth on the centre line at height y, through the points of LINE without a corner."""
    g = np.linspace(LINE[0, 0], LINE[-1, 0], 400)
    line = np.interp(g, *LINE.T)
    for _ in range(2):
        soft = np.exp(-(np.arange(-24, 25) / 10.) ** 2 / 2)
        line = np.convolve(np.pad(line, 24, 'reflect', reflect_type='odd'), soft / soft.sum(), 'valid')
    return np.interp(y, g, line)


def taper(d, y):
    """How the lower face narrows to the chin, read off each sheet row by row; `jaw` is how much, 1 = Lina's small chin."""
    return 1 - d['jaw'] * np.interp(y, (-.226, -.212, -.199, -.186, -.172, -.150, -.130, -.100, -.055), (.27, .25, .215, .175, .140, .110, .092, .050, 0))


def sculpt(d, x, y):
    """Proportional editing, written down: each line pulls or pushes a soft round form along the line of sight."""
    q, a = LEVELS, np.abs(x)

    def form(u, v, wide, high):
        return np.exp(-(u / wide) ** 2 - (v / high) ** 2)
    z = d['cheeks'] * form(a - q['chx'], y - q['chy'], q['chs'], q['chs'] * .95)                         # full low cheeks
    z = z - .0205 * (1 - np.exp(-(a / .078) ** 2)) * glide(.11, .02, y) * glide(-.235, -.175, y)      # the face wraps back towards the ears
    z = z - .0022 * form(a - .043, y + .040, .020, .026)                                                 # the hollow beside the bridge
    z = z - q['socket'] * form(a - EYE[0], y - EYE[1], .036, .031)                                       # sockets the glass sinks into
    z = z + q['brow'] * form(a - .075, y + .006, .050, .020) + q['pad'] * form(a - EYE[0], y - EYE[1] + .040, .030, .012)
    v = y - q['muy']                                                                                     # the muzzle under nose and lips
    z = z + q['muz'] * form(x, v, q['muw'], np.where(v > 0, q['muu'], q['mud'])) + q['chin'] * d['chin'] * form(x, y + .200, q['chw'], .014)
    u, v = a / d['nose'], (y - NOSE_ROOT - d.get('rise', 0)) / d['nose']                                                    # the nose, in its own size
    at, wide, over, under, high = BUTTON
    z = z + d['nose'] * d['tip'] * high * np.exp(-np.hypot(u / wide, (v - at) / np.where(v > at, over, under)) ** np.where(v > at, 2.6, 2.6))
    z = z + d['nose'] * .0030 * np.exp(-(u / .0190) ** 2 - ((v + .006) / .0170) ** 2)                   # the low bridge runs into it
    out, at, wide, high = WING
    z = z + d['nose'] * high * np.exp(-np.hypot((u - out * d['wings']) / wide, (v - at) / wide) ** 2.5)
    z = z - .0034 * form(u - .0112, v + .0362, .0046, .0030) - .0040 * form(x, y + .046, .028, .020)     # nostrils; the dip between the eyes
    drop, broad, tall = d['mouth']
    v = y - (-.1205 + LIPS + q['uph']) / 2                                                      # the groove above the lip
    z = z + q['phil'] * (.7 * form(a - .0085, v, .0050, .0090) - form(x, v, .0050, .0090))
    z = z - q['corner'] * form(a - .0405 * broad, y - LIPS + drop + .0015, .0075, .0075)
    z = z - q['smile'] * form(a - .031 - .018 * np.clip((-.112 - y) / .05, 0, 1), y + .134, .0090, .024)
    a = a / RULER / broad                                                                                 # two lips with a cupid's bow
    v, high, low = (y - LIPS + drop) / RULER - MOUTH[0](a), np.where(a < .225, MOUTH[1](a) * tall, 0), np.where(a < .214, MOUTH[2](a), 0)
    r = np.clip(np.where(v > 0, v / np.maximum(high, 1e-4), -v / np.maximum(low, 1e-4)), 0, 1)
    full = np.where(v > 0, q['up'] * glide(0, .070, high), q['lo'] * glide(0, .085, low))
    lip = (1 - r * r) ** 1.5 * np.where(v > 0, np.sqrt(np.clip(r * 1.2 + .10, 0, 1)), glide(-.10, .75, r)) * full * 1.35
    return z + lip - q['part'] * np.exp(-(v / .0150) ** 2) * glide(.250, .190, a)


def build_skull(d):
    """A clean quad-sphere, shaped as a cage, smoothed by Subsurf level 3, then sculpted with soft falloff."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=5, use_grid_fill=True)
    tilt = Matrix.Rotation(.50, 3, 'X')                                         # one face of the cube looks at nose and mouth
    for v in bm.verts:
        p = Vector([math.copysign(abs(c) ** (1.18 if abs(c) < .999 else 1), c) for c in v.co])
        n = tilt @ p.normalized()
        s, phi = math.acos(clamp(n.y, -1, 1)) / pi, math.atan2(n.x, n.z)
        w, y, z = FRONT(s)
        w *= d['wide'] * 1.025 * taper(d, y)
        v.co = (w * sin(phi), y, z * 1.02 * power(cos(phi), .88) if cos(phi) >= 0 else BACK(s)[0] * cos(phi))
    me = bpy.data.meshes.new('Skull')
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('Skull', me)
    bpy.context.collection.objects.link(o)
    apply(o, 'SUBSURF', levels=3, render_levels=3)
    bm = bmesh.new()
    bm.from_mesh(me)
    # The bare front as a smooth sheet of depths; then a finer mesh where nose, lips and chin need it, and the forms on top.
    bare = BVHTree.FromBMesh(bm)
    step, gx, gy = .004, np.arange(-.192, .1921, .004), np.arange(-.240, .2161, .004)
    sheet = np.array([[(bare.ray_cast(Vector((x, y, 1)), Vector((0, 0, -1)))[0] or Vector((0, 0, 0))).z for x in gx] for y in gy])
    soft = np.exp(-(np.arange(-4, 5) / 1.3) ** 2 / 2)
    seen = (sheet > .02).astype(float)
    for axis in (0, 1):
        sheet, seen = (np.apply_along_axis(lambda q: np.convolve(q, soft, 'same'), axis, q) for q in (sheet * (seen if axis == 0 else 1), seen))
    sheet = sheet / np.maximum(seen, 1e-6)

    def depth(x, y):                                                            # cubic between the samples
        u, v = (x - gx[0]) / step, (y - gy[0]) / step
        i, j = np.floor(u).astype(int), np.floor(v).astype(int)
        f, g = u - i, v - j

        def weights(t):
            return [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6]
        return sum(b * a * sheet[np.clip(j + n - 1, 0, len(gy) - 1), np.clip(i + m - 1, 0, len(gx) - 1)]
                   for n, b in enumerate(weights(g)) for m, a in enumerate(weights(f)))
    for inside in (lambda c: abs(c.x) < .078 and -.236 < c.y < -.044,
                   lambda c: (abs(c.x) < .042 and -.134 < c.y < -.078) or (abs(c.x) < .046 and -.186 < c.y < -.130)):
        chosen = [f for f in bm.faces if f.normal.z > .25 and inside(f.calc_center_median())]
        bmesh.ops.subdivide_edges(bm, edges=list({e for f in chosen for e in f.edges}), cuts=1, use_grid_fill=True)
    front = [v for v in bm.verts if v.co.z > .012]
    x, y, z = np.array([v.co for v in front]).T
    w = np.interp(y, ROWS[:, 1], ROWS[:, 0]) * d['wide'] * taper(d, y)
    edge = np.minimum(1, 2.2 * np.sqrt(np.clip(1 - (x / np.maximum(w, 1e-4)) ** 2, 0, 1)))
    k = np.clip((edge - .55) / .35, 0, 1)
    z = z * (1 - k) + depth(x, y) * k
    k = glide(-.2235, -.196, y) * glide(.070, .020, y)
    z = z * (1 + ((FOREHEAD + middle_line(y)) / np.maximum(depth(x * 0, y), .03) - 1) * k) + sculpt(d, x, y) * edge
    for v, q in zip(front, z):
        v.co.z = q
    for low, times in ((-.176, 10), (-.192, 14)):                               # the jaw is one round, without a seam where front and underside meet
        chosen = [v for v in bm.verts if v.co.y < low + .06 * ease(.13, .05, v.co.z)]
        for _ in range(times):
            bmesh.ops.smooth_vert(bm, verts=chosen, factor=.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.normal_update()
    tree = SKIN['tree'] = BVHTree.FromBMesh(bm)
    # The back of the skull is always under wool: leave it out.
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < -.060 and f.calc_center_median().y > .02],
                     context='FACES')
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z > 0 and opening(
        abs(f.calc_center_median().x) - EYE[0], f.calc_center_median().y - EYE[1]) < 1.52], context='FACES')
    part = Part()
    bm.verts.ensure_lookup_table()
    part.v = [in_head(v.co) for v in bm.verts]
    part.f = [tuple(v.index for v in f.verts) for f in bm.faces]
    bm.verts.index_update()
    part.uv = [[(0, 0)] * len(f) for f in part.f]
    part.c = [np.ones(3) for _ in part.v]
    part.m = ['face'] * len(part.f)
    bm.free()
    bpy.data.objects.remove(o)

    def surface(x, y):
        hit = tree.ray_cast(Vector((x, y, 1)), Vector((0, 0, -1)))[0]
        return hit.z if hit else 0.
    return part, surface


def lid_table(size=1.):
    p = np.array(OPENING) * size
    way, far = np.degrees(np.arctan2(p[:, 1], p[:, 0])) % 360, np.hypot(*p.T)
    order = np.argsort(way)
    line = np.interp(np.arange(-60, 420), np.concatenate([way[order] - 360, way[order], way[order] + 360]), np.tile(far[order], 3))
    bell = np.exp(-(np.arange(-15, 16) / 4.5) ** 2 / 2)
    return np.convolve(line, bell / bell.sum(), 'same')[60:421] * RULER


LIDS = lid_table()


def lid_edge(x, y):
    """How far the lids' edge is from the middle of the eye in this direction. x grows outwards."""
    return np.interp(np.degrees(np.arctan2(y, x)) % 360, np.arange(361), LIDS)


def opening(x, y):
    """0 in the middle of the eye, 1 on the edge of the lids, then on by even steps, so a lid is as wide at the corners as above."""
    far, edge = math.hypot(x, y), float(lid_edge(x, y))
    return far / edge if far < edge else 1 + (far - edge) / .0243


LID = [(.90, -.0085, -.0085), (.95, -.0040, -.0040), (.985, -.0010, -.0015), (1.01, .0006, -.0001), (1.04, .0014, .0009), (1.08, .0019, .0013),
       (1.13, .0020, .0014), (1.18, .0017, .0012), (1.22, .0011, .0009), (1.25, .0006, .0006), (1.29, .0007, .0002), (1.36, .0008, .0003),
       (1.50, .0004, .0003), (1.70, .0002, .0002), (1.90, -.0002, -.0002), (2.05, -.0016, -.0016)]    # from the glass outwards: upper lid with the fold above it, lower lid


LIFTED = [0]                                # how far the finished face has been raised (raise_face)


def in_face(me):
    """Every corner of the finished head in the units of the tables above."""
    co = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', co)
    co = co.reshape(-1, 3) / SIZE
    return np.stack([co[:, 0] - HEAD_AT[0] + NECK[0], co[:, 2] + NECK[1] - HEAD_AT[1] - LIFTED[0], -co[:, 1] - HEAD_AT[2]], 1) / HEAD


def round_the_eyes(p):
    """0 to 1: where the lids' patch lies over the skull's own skin."""
    u, w = np.abs(p[:, 0]) - EYE[0], p[:, 1] - EYE[1]
    ring = 1 + (np.hypot(u, w) - lid_edge(u, w)) / .0243
    return glide(1.36, 1.50, ring) * glide(2.60, 2.20, ring) * (p[:, 2] > .05)


LEANS = .34                                  # an ear lies along the head, its top farther back than its lobe


def lids(part, s, surface):
    """Bisque lids with a rolled edge that overlaps the bead: a full upper lid with its crease, a slight lower one."""
    n, faces, around = len(part.v), len(part.m), 96

    def lid(u, v):
        ring, high, low = LID[round(v * (len(LID) - 1))]
        a = u * TAU
        ring = lid_edge(cos(a) * s, sin(a)) * min(ring, 1) + max(0, ring - 1) * .0243
        x, y = s * EYE[0] + cos(a) * ring, EYE[1] + sin(a) * ring
        z = sum(surface(x + i * .0025, y + j * .0025) for i, j in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))) / 5
        k = ease(-.25, .60, sin(a))
        return np.array([x, y, z + (low + (high - low) * k) * (.55 if low > -.001 else 1)])
    part.grid(around, len(LID) - 1, lid, 'face', np.ones(3), wrap=True)
    part.m[faces:faces + 2 * around] = ['shade'] * (2 * around)                 # the wall behind the edge: dark, and it never shines
    for i in range(3 * around):                                                 # lashes darken the upper edge; the lower one stays skin
        k = ease(-.35, .25, sin((i % around) * TAU / around))
        part.c[n + i] = rgb('a87a66') * (1 - k) + rgb('1c0d08') * k
    return n


def eye_picture(side, iris):
    """The glass bead: a soft black heart, a warm brown that grows lighter downwards as light gathers in glass, a dark rim, the lid's shade
    over the top, and one soft window up on the left in both eyes."""
    n = 512
    x, y = np.meshgrid(*[((np.arange(n) + .5) / n * 2 - 1) / .98] * 2)
    x, y = x * BEAD[0] / iris, y * BEAD[1] / iris + .02                         # 1 = the rim of the iris, which stands on the lower lid
    far, r = np.hypot(x, y), np.random.default_rng(3)
    turn_ = np.arctan2(y, x)
    grain = sum(np.sin(turn_ * k + r.uniform(0, 6)) for k in (23, 37, 58, 91)) / 4

    def soft(a, b, q):
        q = np.clip((q - a) / (b - a), 0, 1)
        return q * q * (3 - 2 * q)

    def over(k, colour):
        nonlocal c
        c = c * (1 - k[..., None]) + rgb(colour) * k[..., None]
    c = np.ones((n, n, 1)) * rgb('423834')
    over(soft(.35, -.80, y), '62534a')
    over(.36 * np.exp(-((x - .10) / .52) ** 2 - ((y + .66) / .22) ** 2), '7c6253')
    c = c * (1 + .26 * grain * soft(.45, .75, far))[..., None]
    over(soft(.76, .34, far), '1c1b1b')
    over(soft(.76, .97, far) * .78, '1c1310')
    over(soft(.965, 1.05, far), 'd6cac2')
    over(soft(1.10, 1.55, far) * .48, '97705f')
    c = c * (1 - .66 * soft(.34, .96, y + .16 * x * x))[..., None]              # the upper lid's shade falls on glass and white alike
    for (cx, cy), (w, h), lean, k, colour in (((-.24 if side < 0 else -.32, .38), (.23, .20), .55, .86, 'c9d5da'),
                                              ((-.42 if side < 0 else -.50, .08), (.15, .15), .35, .16, 'a9b4b6'),
                                              ((.58, -.02), (.10, .26), .20, .12, 'cdbfae')):
        a, b = x - cx, y - cy
        a, b = a * cos(lean) + b * sin(lean), -a * sin(lean) + b * cos(lean)
        pane = 1 - .55 * np.exp(-(a / .022) ** 2) if k > .5 else 1.               # a window of two lights, its bar between them
        over(k * pane * soft(1.25, .50, (np.abs(a / w) ** 2.6 + np.abs(b / h) ** 2.6) ** (1 / 2.6)), colour)
    px = np.ones((n, n, 4), np.float32)
    px[..., :3] = np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, 1) ** (1 / 2.4) - .055)
    return px


def build_head(d, bakery, root):
    skull, surface = build_skull(d)
    white = np.ones(3)
    trim = Part()
    for s in (-1, 1):
        lids(trim, s, surface)
        n = len(trim.v)

        turned = lambda u: u * TAU if s > 0 else pi - u * TAU                    # the right ear is the left one in a mirror

        def ear(u, v):                                                          # a rolled edge, a second fold inside it, a deep hollow, a full lobe
            a = turned(u)
            rim = exp(-((v - .80) / .115) ** 2) * (.30 + .70 * ease(-.95, -.35, sin(a))) * (.20 + .80 * ease(-.95, -.30, cos(a)))
            far = math.hypot((cos(a) * v + .24) / .40, (sin(a) * v + .04) / .56)     # from the middle of the hollow: long, and open towards the face
            inner = .0034 * exp(-((v - .47 - .05 * sin(a)) / .085) ** 2) * ease(-.35, .45, cos(a - .35))
            hollow = .0085 * clamp(1 - far ** 2) ** .8
            lobe = .0052 * ease(-.50, -1, sin(a)) * exp(-((v - .60) / .30) ** 2)
            x, y = cos(a) * v * (.0325 - .0075 * max(0, -sin(a)) ** 1.5), sin(a) * v * .0455
            x, y = x * cos(LEANS) + y * sin(LEANS), y * cos(LEANS) - x * sin(LEANS)      # its top leans back
            return np.array([s * x, y, .0058 * rim + inner + lobe - hollow - .017 * power((v - .80) / .20, 2.2) - .013 * ease(-.30, -.95, cos(a)) * v ** 3])
        trim.grid(32, 20, ear, 'ear', np.array([.95, .85, .80]), wrap=True)
        for i in range(32 * 21):                                                # warm shade in the hollow and in the groove under the rolled edge
            a, v = turned((i % 32) / 32), (i // 32) / 20
            far = math.hypot((cos(a) * v + .24) / .40, (sin(a) * v + .04) / .56)
            shade = 1.1 * ease(1.05, .30, far) + .42 * exp(-((v - .63) / .070) ** 2) * ease(-.6, .2, sin(a)) * ease(-.6, .1, cos(a))
            trim.c[n + i] = trim.c[n + i] * (1 - np.array([.40, .55, .57]) * min(1, shade))
        trim.move(turn(y=s * 1.06, z=-s * .16, at=(s * d['ears'][1], -.086, d['ears'][2]), scale=d['ears'][0]), n)
    trim.move(HEAD_MATRIX)
    head = join('Head', [to_object(skull, 'Skull', NECK), to_object(trim, 'Trim', NECK)])
    # The painted face lies on the head as seen from the front; Cycles bakes the paint through this map.
    me = head.data
    local = in_face(me)
    corner = np.empty(len(me.loops), np.int32)
    me.loops.foreach_get('vertex_index', corner)
    flat = local[corner, :2].copy()                                             # behind the ears the map folds out to plain skin
    count = np.empty(len(me.polygons), np.int32)
    me.polygons.foreach_get('loop_total', count)
    owner = np.repeat(np.arange(len(count)), count)
    half = np.sign(np.bincount(owner, flat[:, 0]) + 1e-9)[owner]
    behind = local[corner, 2] < 0
    flat[behind, 0] = half[behind] * (.180 + np.minimum(.060, -local[corner, 2][behind] * .35))
    me.uv_layers.active.data.foreach_set('uv', (.5 + flat / SPAN).astype(np.float32).ravel())
    me.attributes.new('Place', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', local.astype(np.float32).ravel())
    index = np.empty(len(me.polygons), np.int32)
    me.polygons.foreach_get('material_index', index)

    def place():
        n, s = Node.tree.nodes.new('ShaderNodeAttribute'), Node.tree.nodes.new('ShaderNodeSeparateXYZ')
        n.attribute_name = 'Place'
        Node.tree.links.new(n.outputs['Vector'], s.inputs[0])
        return [Node(q) for q in s.outputs]
    nodes, ears = (MATERIALS[n].node_tree.nodes for n in ('face', 'ear'))
    nodes['Face'].image = ears['Face'].image = bakery.bake('face', head, 2048, colour=lambda: painted_face(d, *place()))
    nodes['Relief'].image = ears['Relief'].image = bakery.bake('face-relief', head, 1024, height=lambda: face_relief(d, *place()[:2]), deep=HEAD * SIZE)
    me.polygons.foreach_set('material_index', index)
    me.attributes.remove(me.attributes['Place'])
    normals = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('normal', normals)
    normals, near = normals.reshape(-1, 3), round_the_eyes(local)
    for i in np.nonzero(near > 0)[0]:
        (px_, py_, _), e = local[i], .004
        slope = [(surface(px_ + e * m, py_ + e * k) - surface(px_ - e * m, py_ - e * k)) / (2 * e) for m, k in ((1, 0), (0, 1))]
        flat_ = np.array([-slope[0], -1, -slope[1]])
        normals[i] = normals[i] * (1 - near[i]) + flat_ / np.linalg.norm(flat_) * near[i]
    me.normals_split_custom_set_from_vertices(rows(normals))
    hang(head, root)
    eyes = empty('Eyes', in_head((0, EYE[1], .16)), head)
    for s, name in ((1, 'EyeL'), (-1, 'EyeR')):
        ways = [k * TAU / 24 for k in range(24)]                                # the glass is ground to fit: it touches the lids' edge all round
        rim = np.array([(cos(a), sin(a)) for a in ways]) * np.array([[lid_edge(cos(a) * s, sin(a))] for a in ways])
        bend = lambda x, y: np.stack([np.ones_like(x), x, y, x * x - y * y, x * y], -1)
        fit = np.linalg.lstsq(bend(*rim.T), np.array([surface(s * EYE[0] + x, EYE[1] + y) for x, y in rim]), rcond=None)[0]
        dome = BEAD[2] * np.sqrt(1 - ((rim / BEAD[:2]) ** 2).sum(1)).max()
        at = in_head((s * EYE[0], EYE[1], fit[0] - dome - .0022))
        GLASS[s] = (fit, fit[0] - dome - .0022)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=1)
        o = bpy.context.object
        o.name = o.data.name = name
        o.data.transform(Matrix.Diagonal((*(BEAD[i] * HEAD * SIZE for i in (0, 2, 1)), 1)))
        bpy.ops.object.shade_smooth()
        me = o.data
        if GAME:                                                                # the back of a bead is never seen; cut it before the glass is bent, or a corner goes too
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > .003 * SIZE], context='VERTS')
            bm.to_mesh(me)
            bm.free()
        for v in me.vertices:
            v.co.y -= float(bend(v.co.x / (HEAD * SIZE), v.co.z / (HEAD * SIZE)) @ fit - fit[0]) * HEAD * SIZE
        seen = [(.5 + .49 * v.co.x / (BEAD[0] * HEAD * SIZE), .5 + .49 * v.co.z / (BEAD[1] * HEAD * SIZE)) for v in me.vertices]
        me.uv_layers.active.data.foreach_set('uv', np.array([seen[k.vertex_index] for k in me.loops], np.float32).ravel())
        me.materials.append(MATERIALS[name])
        o['pivot'] = list(at)
        hang(o, eyes)
    return head, surface


# ---------------------------------------------------------------------------------------------------------------- the hair
MIDDLE, SKIN = np.array([0, .02, -.01]), {}


def outward(p, k):
    return p + unit(p - MIDDLE) * k


def clear(p):
    """Keeps hair outside the skull, whatever the guides say."""
    d = p - MIDDLE
    far = float(np.linalg.norm(d))
    hit = SKIN['tree'].ray_cast(Vector(MIDDLE), Vector(d / far))[3] if far > 1e-6 else None
    return p if hit is None or far > hit + .004 else MIDDLE + d / far * (hit + .004)


def tucked(v, ear):
    """Hair behind an ear, never through it: near the ear nothing stands farther out than its back."""
    big, x, z = ear
    u, w = (z - v[:, 2]) / .872, v[:, 1] + .086                                # back and up from its middle, then along its own axes
    r = np.hypot((u * cos(LEANS) - w * sin(LEANS)) / (.0335 * big), (w * cos(LEANS) + u * sin(LEANS)) / (.0465 * big))
    back = x - .56 * (v[:, 2] - z) - .034
    v[:, 0] -= np.sign(v[:, 0]) * np.maximum(np.abs(v[:, 0]) - back, 0) * glide(1.34, 1.14, r)
    return v


def on_skin(p):
    """The point on the skull in this direction, a hair's breadth above it."""
    d = unit(p - MIDDLE)
    hit = SKIN['tree'].ray_cast(Vector(MIDDLE), Vector(d))[3]
    return p if hit is None else MIDDLE + d * (hit + .004)


def full(p):
    """Wool stands up from the crown and out at the temples, unevenly, so the head has no hard outline."""
    side = (.002 if SKIN.get('short') else .013) * exp(-((p[1] + .035) / .060) ** 2) * ease(.105, .165, abs(p[0]))     # and fullest beside the eyes, over the ears
    return side + ease(-.06, .10, p[1]) * (.015 + .004 * sin(p[0] * 38 + p[2] * 21) + .003 * sin(p[2] * 47 - p[0] * 17))


def rows(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-9)


def strands(part, spine, outs, wide, deep, count, dye, rng, span=(0, 1), long=(.6, 1), steps=11, thick=.00068, frizz=.0019, stray=.10, tones=(.64, 1.44), shade=None):
    """A lock made of single hairs, each a real thread with its own way, tone and length.

    `spine`, `outs`, `wide`, `deep`: the middle of the lock, which way is up and its half width and height, row by row.
    `span` is the part of its round that carries hairs, in half turns (0 to 1: the upper side). A thread is one ribbon whose
    two edges have normals leaning apart, so light rolls over it as over a round thread."""
    if GAME:
        count, steps, thick, frizz = max(2, round(count * HAIRS[GAME][0])), min(steps, STEPS) if steps < 20 else steps // 2, thick * HAIRS[GAME][1], frizz * .7
    spine, outs = np.asarray(spine, float), np.asarray(outs, float)
    rows_, at = len(spine), np.linspace(0, 1, len(spine))
    along = rows(np.gradient(spine, axis=0))
    outs = rows(outs - along * np.sum(outs * along, 1, keepdims=True))
    sides = np.cross(along, outs)
    share = rng.uniform(*long, count)
    begin = rng.uniform(0, 1, count) * (1 - share)
    begin[rng.random(count) < .35] = 0
    t = begin[:, None] + share[:, None] * np.linspace(0, 1, steps)[None]        # where each point of each hair lies along the lock
    pick = lambda table: np.stack([np.interp(t, at, table[:, i]) for i in range(table.shape[1])], -1)
    p, d, o, s = pick(spine), rows(pick(along)), rows(pick(outs)), rows(pick(sides))
    w, h = np.interp(t, at, wide), np.interp(t, at, deep)
    one = lambda lo, hi: rng.uniform(lo, hi, count)[:, None]
    a = pi * (one(*span) + one(-.10, .10) * t + .05 * np.sin(t * one(5, 14) + one(0, 6)))
    reach = one(.78, 1.04) + (rng.random(count) < stray)[:, None] * one(.2, .9) * np.sin(pi * np.linspace(0, 1, steps))[None]
    n = rows(s * (np.cos(a) * h)[..., None] + o * (np.sin(a) * w)[..., None])
    p = p + (s * (np.cos(a) * w * reach)[..., None] + o * (np.sin(a) * h * reach)[..., None])
    for f in (1., .5):                                                          # each hair is a little crooked
        p = p + np.cross(d, n) * (frizz * f * np.sin(t * one(10, 34) / f + one(0, 6)))[..., None] + n * (frizz * .6 * f * (1 + np.sin(t * one(10, 34) / f + one(0, 6))))[..., None]
    across = rows(np.cross(d, n))
    end = np.linspace(0, 1, steps)[None]
    girth = (thick * one(.7, 1.3) * np.minimum(1, np.minimum(end * 7 + .25, (1 - end) * 5 + .10)))[..., None]
    tone = one(*tones) * (.60 + .40 * np.clip(np.sin(a), 0, 1) if span == (0, 1) else 1.) * (np.interp(t, at, shade) if shade is not None else 1.)
    tone = np.broadcast_to(tone, a.shape)
    colour = np.clip(np.asarray(dye) * tone[..., None] * (1 + one(-.05, .05)[..., None] * np.array([1., 0, -1.])), 0, 1)
    v = np.stack([p - across * girth, p + across * girth], 2).reshape(-1, 3)
    normal = rows(np.stack([n - across * .32, n + across * .32], 2)).reshape(-1, 3)
    n0 = len(part.v)
    part.v.extend(v)
    part.c.extend(np.repeat(colour.reshape(-1, 3), 2, 0))
    part.n.update(zip(range(n0, n0 + len(v)), normal))
    for i in range(count):
        for j in range(steps - 1):
            q = n0 + (i * steps + j) * 2
            part.f.append((q, q + 1, q + 3, q + 2))
    part.uv.extend([[(0, 0)] * 4] * (count * (steps - 1)))
    part.m.extend(['strand'] * (count * (steps - 1)))


def strand_lock(part, path, girth, deep, lies_on, count, dye, rng, samples=16, **more):
    """The same, along a path given as a function."""
    ts = np.linspace(0, 1, samples)
    spine = np.array([path(t) for t in ts])
    middle = np.array([lies_on(t) if callable(lies_on) else lies_on for t in ts])
    strands(part, spine, spine - middle, [girth(t) for t in ts], [deep(t) for t in ts], count, dye, rng, **more)


def tuft(part, p, along, out, dye, r, big=1., stand=1.):
    """One small card of short curved hairs, rooted in the wool and leaning with it."""
    if GAME and r.random() > .5:
        return
    side, n0 = unit(np.cross(along, out) + along * r.uniform(-.9, .9)), len(part.v)
    wide, high, lean, tone = .034 * big * r.uniform(.7, 1.3), .023 * big * r.uniform(.5, 1.35), r.uniform(.5, 1.5), dye * r.uniform(.85, 1.6) * (1.3 if stand == 1 else 1)
    for h, push in ((-.12, 0), (.5, .22), (1, .62)):
        for q in (-1, 1):
            part.v.append(p + side * q * wide * .5 + out * high * h * .85 * stand + along * high * (push * lean + h * (1 - stand)))
            part.c.append(tone)
    x = r.random()
    for j in (0, 2):
        q = [n0 + j, n0 + j + 1, n0 + j + 3, n0 + j + 2]
        p = [(x, j / 4), (x + .5, j / 4), (x + .5, j / 4 + .5), (x, j / 4 + .5)]
        turned = np.dot(np.cross(part.v[q[1]] - part.v[q[0]], part.v[q[2]] - part.v[q[0]]), out) < 0
        for back in ((turned,) if stand < 1 else (False, True)):
            part.f.append(tuple(q[::-1] if back else q))
            part.uv.append(p[::-1] if back else p)
            part.m.append('down')


def gathered(k, t, seed, many):
    """Neighbours close into one lock that ends in a point: where this hair runs, and how far its lock reaches."""
    g = min(many - 1, math.floor(k * many))
    r = random.Random(seed * 97 + g)
    middle, reach = (g + .5 + (r.random() - .5) * .4) / many, .92 + .17 * r.random() * (1 - .25 * ease(.3, .6, k)) - .02 * ease(.3, .6, k) + .13 * (1 - ease(.15, .30, k)) * (g % 2)
    return clamp(k + (middle - k) * (.86 - .50 * ease(.3, .6, k)) * ease(.40, 1.02, t / reach)), reach - (.17 - .06 * ease(.25, .5, k) + .20 * (1 - ease(.15, .30, k))) * abs(k - middle) * many


def dress_hair(part, guides, side, dye, seed, tips=0., wave=.014, loose=None, fibres=60, tufts=900, net=(26, 90), locks=46, over=62, many=22, edge=0.):
    """From the parting to where it is gathered: a dark undercoat, side by side locks of single strands, and looser locks over them."""
    combed, r, rng = comb(guides, side), random.Random(seed), np.random.default_rng(seed)

    def at(k, t):
        if t > 1:                                                               # tips run on past the edge
            return clear(at(k, 1) + (at(k, 1) - at(k, .94)) * (t - 1) / .06)
        p = combed(clamp(k), t)
        if edge and k < .22:                                                    # the hairline is no line: it swells and draws back
            p = p + unit(combed(0, t) - combed(.12, t)) * edge * (sin(t * 21 + seed) + .5 * sin(t * 37)) * (1 - ease(.02, .22, k)) * ease(0, .12, t) * (1 - ease(.75, .95, t))
        if k < .16 and not tips:                                                # the edge lies on the forehead, it does not stand off
            q = on_skin(p)
            return q if k <= .04 else p + (q - p) * (1 - ease(.04, .16, k))
        return clear(p)

    def flow(k, t):                                                             # neighbours wave together
        return k + (wave * sin(t * 9 + k * 7 + seed) + wave * .45 * sin(t * 17 + k * 23)) * min(1, t * 3) * min(1, k * 12)

    def lie(k, t):
        """The surface the locks lie on."""
        p = at(flow(k, t), t)
        edge = power(clamp(min(k * 17, (1 - k) * 30, (1 - t) * 15 if tips else 1)), .5)
        up = full(p) * (.25 + .75 * ease(0, .13, t))
        return outward(p, (up + .0045) * edge - .006 * (1 - edge))
    n = len(part.f)
    part.grid(*net, lambda u, v: outward(lie(v, u * (.70 + .25 * ease(.24, .44, v) + .012 * sin(v * 61) * sin(v * 23) if tips else 1)), -.0012), 'wool', dye * .86, (1, 1), shade=lambda u, v: .55 + .45 * ease(0, .07, u))
    part.uv[n:] = [[(y * 4, x * 2.2) for x, y in q] for q in part.uv[n:]]       # the fibres run from the parting outwards
    part.face_out(n, MIDDLE)
    for i in range(locks + over):
        top = i >= locks                                                        # the first lie side by side, the others wander over them
        k = r.random() ** .9 * .96 + .02 if top else (i + .5) / locks
        a, b = (.01 + .55 * r.random(), 0) if top else (0, 1 if not tips else .93 + .20 * r.random())
        b = gathered(k, 1, seed, many)[1] if tips else b or min(1, a + .30 + .35 * r.random())
        veer, tone, high = r.uniform(-.030, .030) if top else r.uniform(-.012, .012), (.64 + .86 * r.random() ** 1.3) if tips else r.uniform(.72, 1.34), r.uniform(.0050, .0088)
        ts = np.linspace(a, b, 15)
        bend, turn_ = r.uniform(.003, .008), r.random() * 6
        way = [clamp(k + veer * (t - a) + (.010 * sin(t * 6 + k * 40 + seed) + bend * sin(t * 13 + turn_)) * (.4 if tips else 1) * min(1, t * 4, (1.04 - t) * 5) * min(1, k * 9)) for t in ts]
        way = [gathered(q, t, seed, many)[0] for q, t in zip(way, ts)] if tips else way
        spine = np.array([lie(q, t) for q, t in zip(way, ts)])
        gap = np.array([np.linalg.norm(lie(clamp(q + .5 / locks), t) - lie(clamp(q - .5 / locks), t)) for q, t in zip(way, ts)])
        x = (ts - a) / (b - a)
        breathe = 1 + .28 * np.sin(x * r.uniform(5, 9) + r.random() * 6)        # it swells and draws in on its way
        wide = np.clip(gap * .68, .0022, .0165) * breathe * (np.sin(pi * np.clip(.10 + .84 * x, 0, 1)) ** .5 if top else 1)
        deep = np.minimum(high, wide * .72) * (.55 + .45 * np.clip(ts * 9, 0, 1))
        if tips:
            wide, deep = wide * (1 - .90 * x ** 3.2), deep * (1 - .8 * x ** 4)      # pointed, no two the same length
        outs = spine - MIDDLE
        lift = (.0022 * np.sin(pi * x) if top else 0 * x) + .0006
        strands(part, spine + rows(outs) * lift[:, None], outs, wide, deep, 27 if top else 32, dye * tone, rng,
                shade=.50 + .50 * np.clip(ts * 11, 0, 1), long=(.45, 1) if top else (.35, .8), steps=10, **({} if tips else dict(frizz=.0018, stray=.10, tones=(.66, 1.38))))
    for i in range(0 if tips else 34):                                          # single hairs soften the line where the hair begins
        a, drop, long = .03 + .88 * r.random(), .004 + .014 * r.random(), .12 + .18 * r.random()
        ts = np.linspace(0, 1, 12)
        spine = np.array([outward(on_skin(at(.012, min(1, a + long * t)) - np.array([0, drop * sin(min(1, t * 1.15) * pi * .62), 0])), .0012 + .004 * (1 - t)) for t in ts])
        strands(part, spine, spine - MIDDLE, np.full(12, .0030), np.full(12, .0015), 4, dye * r.uniform(.9, 1.2), rng, steps=10, thick=.0007)
    for i in range(round(tufts * .4)):                                            # down: tufts of short hairs that stand off all over
        k, t = r.random(), .04 + .92 * r.random()
        p, along = lie(k, t), unit(lie(k, min(1, t + .04)) - lie(k, max(0, t - .04)))
        tuft(part, outward(p, .0055), along, unit(p - MIDDLE), dye, r, *((1.1, r.uniform(.25, .5)) if i % 3 else (1.3, 1.)))
    for i in range(fibres):
        k, t = r.random(), .02 + .93 * r.random()
        p = outward(lie(k, t), .005)
        loose.append((p, at(k, min(1, t + .03)) - at(k, t), p - MIDDLE, False))
    return at, lie


def plait(part, centre, frame, radius, dye, turns, taper, seed):
    """Three strands over and under; they never cut through each other. Loose wool frays along each of them."""
    r, rng = random.Random(seed), np.random.default_rng(seed)
    for i in range(3):
        tone = .92 + .16 * r.random()

        def path(t, i=i):
            (u, v), a, k = frame(t), t * turns * TAU + i * TAU / 3, radius * (1 - (1 - taper) * t)
            return centre(t) + u * sin(a) * k * .56 + v * sin(a * 2) * k * .40

        def crossing(t, i=i):
            return .55 + .45 * (.5 + .5 * sin((t * turns * TAU + i * TAU / 3) * 2))
        swell = lambda t, i=i: (1 + .09 * sin(t * 23 + i * 2.1 + seed)) * (.12 + .88 * ease(0, .07, t))      # it grows out of the hair
        wide, deep = lambda t: radius * .62 * (1 - (1 - taper) * t) * swell(t), lambda t: radius * .52 * (1 - (1 - taper) * t) * swell(t)
        part.lock(path, lambda t: wide(t) * .94, lambda t: deep(t) * .94, dye * tone * .85,
                  centre, round(turns * (18 if radius > .04 else 9 if GAME else 14)), 10 if radius > .04 else 6 if GAME else 8, crossing, .35, tile=.15, rough=.06)
        strand_lock(part, path, wide, deep, lambda t: centre(t) - frame(t)[1] * radius * .12, round(turns * (135 if radius > .04 else 60)), dye * tone, rng, round(turns * (26 if radius > .04 else 16)), span=(0, 2), long=(.18, .30), steps=12, stray=.10, frizz=.0022, tones=(.62, 1.42),
                    shade=[.10 + .95 * crossing(t) ** 1.6 for t in np.linspace(0, 1, round(turns * (26 if radius > .04 else 16)))])
        for j in range(round(turns * (34 if radius > .04 else 12))):                                      # soft hairs off each strand
            t = r.random()
            out = unit(path(t) - centre(t) + np.array([r.uniform(-.3, .3) * radius for _ in range(3)]))
            tuft(part, path(t) + out * radius * .46 * (1 - (1 - taper) * t), unit(path(min(1, t + .02)) - path(max(0, t - .02))), out, dye * tone, r, .75 if radius > .04 else .42, 1. if j % 4 == 0 else r.uniform(.25, .5))


def fuzz(loose, path, thick, middle, r, count):
    """Short fibres standing off a curl all round, so its edge is soft."""
    for _ in range(count):
        t, turn_ = r.random(), unit(np.array([r.random() - .5, r.random() - .5, r.random() * .8]))
        p = path(t)
        o = unit(unit(p - middle) * .5 + turn_)
        loose.append((p + o * thick * .80, path(min(1, t + .03)) - path(max(0, t - .03)), o, None))


def yarn(part, path, thick, dye, r, loose, steps=30):
    """One loose curl: three thin strands twisted softly together, thinning to a point."""
    rng = np.random.default_rng(r.randrange(10 ** 6))

    def girth(t):
        return thick * (.30 + .70 * ease(0, .16, t)) * (1 - .55 * t ** 2) + .0004
    part.lock(path, lambda t: girth(t) * .62 * (1 - .8 * t ** 4), lambda t: girth(t) * .62 * (1 - .8 * t ** 4), dye * .85, MIDDLE, steps, 6, None, .3, tile=.15)
    strand_lock(part, path, girth, girth, MIDDLE, 34 if thick > .005 else 12, dye, rng, steps, span=(0, 2), long=(.6, 1), steps=steps, frizz=.0012, stray=.16)
    fuzz(loose, path, thick, MIDDLE, r, 16)
    for _ in range(round(steps * .5)):
        t = r.random()
        d = unit(path(min(1, t + .02)) - path(max(0, t - .02)))
        out = unit(np.array([r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(0, 1)]) + unit(path(t) - MIDDLE) * .5)
        tuft(part, path(t) + out * thick * .5 * (1 - .7 * t), d, out, dye, r, .42)


def wisps(part, p, out, along, wide, high, dye, r):
    """One halo card: it stands on the wool, bends a little, and is seen only where the wool ends against the background."""
    if GAME and r.random() > .62:
        return
    out, (a, b), lean = unit(out), r.choice(((0, 1), (1, 0))), r.uniform(-.25, .25)
    side = unit(along - out * (along @ out))
    bend, tone = np.cross(side, out) * r.uniform(-.25, .25), dye * r.uniform(.95, 1.35)
    for back in (False, True):                                                  # two faces with points of their own: both sides take the wool's light
        n0 = len(part.v)
        for j in range(3):
            h = j / 2
            for q in (-.5, .5):
                part.v.append(p + side * wide * (q + lean * h * h) + out * high * h + bend * high * h * h)
                part.c.append(tone)
        for j in (0, 2):
            q, uv = (n0 + j, n0 + j + 1, n0 + j + 3, n0 + j + 2), [(a, j / 4), (b, j / 4), (b, j / 4 + .5), (a, j / 4 + .5)]
            part.f.append(q[::-1] if back else q)
            part.uv.append(uv[::-1] if back else uv)
            part.m.append('halo')


def halo(part, dye, seed, step=.17):
    """Wisps all over the outside of the hair, two crossed cards at a place, and short ones over the skin along the hairline."""
    r, v = random.Random(seed), np.array(part.v)
    d = v - MIDDLE
    far = np.linalg.norm(d, axis=1)
    high = np.floor(np.arcsin(np.clip(d[:, 1] / far, -1, 1)) / step)
    cell = high * 1000 + np.floor(np.arctan2(d[:, 0], d[:, 2]) * np.cos(high * step) / step)
    order = np.lexsort((far, cell))
    first = np.flatnonzero(np.append(True, cell[order][1:] != cell[order][:-1]))
    size = np.diff(np.append(first, len(order)))
    last = order[(first + size * .90).astype(int)[size > 30]]                   # where the wool ends in each direction, stray hairs left out
    front = v[(v[:, 2] > .075) & (np.abs(v[:, 0]) < .15) & (v[:, 1] > -.03)]
    for i in last:
        out = d[i] / far[i]
        below = front[np.abs(front[:, 0] - v[i, 0]) < .012]
        if v[i, 2] > .03 and abs(v[i, 0]) < .20 and (len(below) < 20 or v[i, 1] < np.percentile(below[:, 1], 5) + .050):
            continue                                                            # none stands over the forehead: there it reads as dirt
        a = unit(np.cross(out, (0, 0, 1)) + np.array([1e-4, 0, 0]))
        turn_ = r.uniform(-.4, .4)
        for k in (turn_, turn_ + pi / 2):
            wisps(part, v[i] - out * .010, out + np.array([r.uniform(-.2, .2) for _ in range(3)]), a * cos(k) + np.cross(out, a) * sin(k), r.uniform(.045, .075), r.uniform(.014, .028), dye, r)
    for x in np.arange(-.144, .1441, .012):
        some = front[np.abs(front[:, 0] - x) < .006]
        if len(some) > 20:
            p = some[np.argsort(some[:, 1])[len(some) // 22]]
            wisps(part, outward(clear(p), .0030) + np.array([0, .010, 0]), np.array([r.uniform(-.5, .5) + .5 * np.sign(x), -1, .18]), np.array([1., r.uniform(-.3, .3), 0]), r.uniform(.026, .044), r.uniform(.016, .024), dye * (3.2, 2.0, 1.4), r)          # warm: thin dark hair over skin turns grey


def flyaways(part, roots, dye, seed):
    """Single hairs and long wisps, thinner than a pixel, that fade out at the tip: one soft picture for all of them."""
    r = random.Random(seed)
    for at, along, off, wisp in [q for q in roots if q[3] == 'crown'][::4 if GAME else 1]:
        a, b = unit(np.array(along, float)), unit(np.array(off, float))
        side, long, steps = np.cross(a, b), .028 + .070 * r.random() ** 1.6, 6 if GAME else 12
        rise, curl, sway, wave = r.uniform(.35, 1.05), r.uniform(-1.2, -3.8), r.uniform(-.7, .7), r.random() * 6
        n0, tone, p = len(part.v), np.clip(dye * r.uniform(1.0, 1.6) * (1 if GAME else 1.5) / (1 + 1.2 * ease(.06, .25, at[1])), 0, 1), np.asarray(at, float)       # thin hair lets the light through
        for j in range(steps + 1):                                              # it leaves the wool, bends over and curls back
            t = j / steps
            q = rise + curl * t * t + .35 * sin(t * 7 + wave)
            d = a * cos(q) + b * sin(q) + side * sway * sin(t * 4 + wave)
            across, w = unit(np.cross(d, (0, 0, 1)) + np.array([1e-6, 0, 0])), .00066 * (1 - .5 * t)
            part.v += [p - across * w, p + across * w]
            part.c += [tone, tone]
            p = p + unit(d) * long / steps
            if j:
                k = n0 + j * 2
                part.f.append((k - 2, k - 1, k + 1, k))
                part.uv.append([(0, (j - 1) / steps * .8), (1, (j - 1) / steps * .8), (1, t * .8), (0, t * .8)])
                part.m.append('flyaway')
    roots = [q for q in roots if q[3] != 'crown']
    for at, along, off, wisp in roots[::3] if GAME else roots:
        a, b = unit(np.array(along, float)), unit(np.array(off, float))
        side = np.cross(a, b)
        long = .006 + .010 * r.random() if wisp is None else .045 + .040 * r.random() if wisp else .012 + .034 * r.random() ** 2
        bend, rise, sway = 1.2 + 2 * r.random(), .35 + .75 * r.random(), (r.random() - .5) * 1.8
        n0, tone, steps = len(part.v), dye * (.85 + .55 * r.random()), 9 if wisp else 3 if wisp is None else 7
        for j in range(steps + 1):
            t = j / steps
            q = t * bend * (2.1 if wisp else 1)
            p = np.asarray(at) + a * long * (.62 * t + .20 * sin(q) if wisp else sin(q)) + \
                b * long * (1 - cos(q)) * rise * (.22 if wisp else 1) + side * long * sway * t * t
            w = (.00055 if wisp else .00038) * (1 - .5 * t)
            across = unit(np.cross(a * cos(q) + b * sin(q), (0, 0, 1)) + np.array([1e-6, 0, 0]))
            part.v += [p - across * w, p + across * w]
            part.c += [tone, tone]
            if j:
                k = n0 + j * 2
                part.f.append((k - 2, k - 1, k + 1, k))
                part.uv.append([(0, (j - 1) / steps), (1, (j - 1) / steps), (1, t), (0, t)])
                part.m.append('flyaway')


def cloth_tie(part, at, dye):
    """A narrow ribbon wound round the end of a plait and tied in a bow: two open loops, a knot, two hanging ends."""
    part.grid(18, 3, lambda u, v: at + np.array([sin(u * TAU) * (.0300 + .003 * sin(v * pi)), .004 - (v - .5) * .015,
              cos(u * TAU) * (.0290 + .003 * sin(v * pi))]), 'linen', dye, (1.4, .15), True)
    knot = at + np.array([0, .005, .036])
    broad = unit(np.array([0, .90, .44])) * .0125
    for s in (-1, 1):
        def loop(u, v):                                                         # the ribbon runs out, turns and comes back: a teardrop
            return knot + np.array([s * .048 * sin(v * pi) ** .8, .0065 * sin(v * TAU) + .005 * sin(v * pi), .002 + .010 * sin(v * pi)]) + broad * (u - .5) * (.55 + .45 * sin(v * pi))
        part.grid(3, 18, loop, 'linen', dye, (.12, .9))

        def end(u, v):
            wide = np.array([.86, .5 * s, 0]) * .0175 * (.55 + .45 * min(1, v * 3))
            return knot + np.array([s * (.004 + .052 * v + .004 * sin(v * 5)), -.004 - .070 * v - .008 * v * abs(u - .5) * 2, .004 + .006 * sin(v * 4)]) + wide * (u - .5)
        part.grid(3, 10, end, 'linen', dye * .95, (.12, .5))
    part.lock(lambda t: knot + np.array([0, .0075 - .015 * t, .004]), lambda t: .0075, lambda t: .0055, dye * 1.05, tuple(at), 4, 8, mat='linen', tile=.03)


NORMALS = {}


def wool_object(part, name, pivot, parent):
    """The wool itself, and the loose hairs over it as a part of their own ('HairSoft'): those must not cast shadows in the game."""
    kind = ['Soft' if m in ('down', 'wisp', 'flyaway', 'halo') else 'Strands' if m == 'strand' else '' for m in part.m]
    made = []
    for sort in ('', 'Strands', 'Soft'):
        some, new = Part(), {}
        for f, uv, m in (q for q, k in zip(zip(part.f, part.uv, part.m), kind) if k == sort):
            for i in f:
                if i not in new:
                    new[i] = len(some.v)
                    some.v.append(part.v[i])
                    some.c.append(part.c[i])
            some.f.append(tuple(new[i] for i in f))
            some.uv.append(uv)
            some.m.append(m)
        made.append(to_object(some, name + sort, pivot))
        if sort == 'Strands':
            NORMALS[name + sort] = np.array([blender(part.n[i]) for i in new])
    hang(made[0], parent)
    hang(made[1], made[0])
    hang(made[2], made[0])
    return made[0]


# How much farther back the hair reaches than the guides say, from the crown to the nape, measured off the side views of the sheets.
BEHIND = dict(sami=[(.20, .036), (.18, .012), (.11, .014), (.05, .024), (-.04, .030), (-.09, .026), (-.16, .028), (-.21, .014)],
              lina=[(.20, .034), (.18, .014), (.14, .000), (.09, -.010), (.02, .000), (-.04, .014), (-.10, .026), (-.14, .034), (-.20, .030)],
              noor=[(.20, .050), (.18, .042), (.14, .024), (.09, .010), (.02, .008), (-.04, .020), (-.09, .030), (-.14, .036), (-.20, .034)])


def drawn(guide, x, y, z):
    """The same guide, gathered at another place: its far end moves by so much, its root stays."""
    n = len(guide) - 1
    return [(p[0] + x * ease(.35, 1, i / n), p[1] + y * ease(.35, 1, i / n), p[2] + z * ease(.35, 1, i / n)) for i, p in enumerate(guide)]


def lifted(guides, turn_, far=.145):
    """The same guides with the hairline higher on the forehead: they turn up over the skull, most in the middle, not at all at the temples and the crown."""
    def up(p):
        p = np.array(p, float)
        d = p - MIDDLE
        way, long = math.atan2(d[1], d[2]), math.hypot(d[1], d[2])
        way += turn_ * (1 - ease(.80, 1.45, way)) * (1 - ease(far * .55, far, abs(p[0]))) * ease(-.03, .05, p[1]) * ease(.02, .08, p[2])
        return p[0], MIDDLE[1] + long * sin(way), MIDDLE[2] + long * cos(way)
    return [[up(p) for p in g] for g in guides]


def rounded(part, name):
    """A child's head is round behind and tucks in at the neck: the wool goes out to the sheet's own outline."""
    y, z = np.array(sorted(BEHIND[name])).T
    v = np.array(part.v, float)
    v[:, 2] -= np.interp(v[:, 1], y, z) * glide(np.where(v[:, 1] < .06, -.030, .030), -.120, v[:, 2])     # beside the ears nothing moves: they stand free
    part.v = list(v)


def build_hair(name, d, head):
    dye, hair, loose, kids, free = np.clip(rgb(d['hair']) * 1.02, 0, 1), Part(), [], [], []
    SKIN['short'] = name == 'sami'
    line = [(x, y, z) for x, y, z, _ in CURLS[:5]] if name == 'noor' else [(max(.01, x), y * .9, z) for x, y, z in LINA[0][:5]]
    r = random.Random(71 + len(name))
    for s in (-1, 1):
        if name == 'lina':
            close = [[(x * (1 - .10 * ease(.08, .20, x)), y * (1 - min(.09, .022 * max(0, i - 1))) if y > 0 else y, z) for x, y, z in g] for i, g in enumerate(LINA)]
            close = lifted([drawn(g, -.018, .030, -.026) for g in close], .13)
            dress_hair(hair, close, s, dye, 1 + (s > 0), loose=loose, fibres=170, edge=.0060)
            brow, curl = comb(close, s), np.random.default_rng(140 + (s > 0))
            n = len(hair.v)
            for i in range(11):                                                 # wisps that have slipped out along the hairline and curl on the skin
                a, drop, turns, girth = .08 + .078 * i + r.uniform(-.02, .02), r.uniform(.016, .034), r.uniform(1.0, 1.7), r.uniform(.0030, .0048)

                def wisp(t, a=a, drop=drop, turns=turns):
                    p = brow(0, a + .13 * t + .018 * sin(t * turns * TAU)) + np.array([0, -drop * t ** 1.3 + .006 * cos(t * turns * TAU), 0])
                    return outward(on_skin(p), .0015 + .0050 * (1 - t) + .003 * sin(t * pi))
                strand_lock(hair, wisp, lambda t, g=girth: g * (1 - .72 * t), lambda t, g=girth: g * .5 * (1 - .6 * t), MIDDLE, 18, dye * r.uniform(1.15, 1.55), curl, 14, long=(.55, 1), steps=12, frizz=.0008, stray=.10)
            free.append((n, len(hair.v)))
        elif name == 'noor':
            dress_hair(hair, lifted([drawn(g, -.008, -.012, -.018) for g in NOOR_TOP], .15), s, dye, 3 + (s > 0), loose=loose, fibres=130, tufts=620, net=(24, 70), locks=36, over=40)
            dress_hair(hair, lifted([drawn(g, -.008, -.012, -.018) for g in NOOR_LOW], .15), s, dye, 5 + (s > 0), loose=loose, fibres=70, tufts=450, net=(22, 70), locks=34, over=30)
            n, bun = len(hair.v), (s * .196, .076, -.112)
            hair.grid(16, 8, lambda u, v: np.array([sin(u * TAU) * sin(v * pi) * .044, cos(v * pi) * .046,
                                                    cos(u * TAU) * sin(v * pi) * .034]), 'wool', dye * .42, (3, 1), True)
            wound = 2.7

            def coil(t):                                                        # one slim plait wound over a soft ball, from behind it to its middle: braid from every side
                a, q = (t * wound + .30) * TAU * s, 2.05 - 1.98 * t ** .92
                k = .0620 * sin(q) * (.55 + .45 * ease(0, .08, t))              # it comes out of the hair
                return np.array([cos(a) * k, sin(a) * k * 1.06, .0480 * cos(q) - .012 * ease(.93, 1, t)])

            def lay(t):
                a, p = (t * wound + .30) * TAU * s, coil(t)
                up = unit(np.array([p[0], p[1], p[2] * 1.5]))
                return unit(np.cross(np.array([-sin(a), cos(a), 0]), up)) * s, up
            plait(hair, coil, lay, .0315, dye, 7.4, .76, 17 + (s > 0))
            hair.move(turn(y=s * 1.22, z=-s * .10, at=bun, scale=1.20), n)
            n = len(hair.v)
            for way in CURLED[s]:                                               # single curls lying on the forehead, skin between them
                flat = spline([(s * x, y + .031 * (1 - ease(.09, .16, x)), .2) for x, y in way])        # they hang from the hairline

                def path(t, flat=flat):
                    p = flat(t)
                    front = SKIN['tree'].ray_cast(Vector((clamp(p[0], -.146, .146), p[1], 1)), Vector((0, 0, -1)))[0]
                    return outward(np.array(front), .001 + .0055 * ease(0, .15, t) + .006 * ease(.1, .8, t)) + np.array([p[0] - clamp(p[0], -.146, .146), 0, -2.2 * max(0, abs(p[0]) - .146)])
                yarn(hair, path, .0066, dye * r.uniform(1.25, 1.55), r, loose)
            for x, y, z, long, wide, turns, lean in ((.166, -.014, .040, .225, .0140, 3.3, .10), (.160, .014, .056, .085, .0100, 1.4, .16)):
                d_, hand, start = unit(np.array([s * lean, -1, .06])), r.choice((-1, 1)), r.random() * 6

                def path(t, x=x, y=y, z=z, long=long, wide=wide, turns=turns, d_=d_, hand=hand, start=start):
                    a, k = start + hand * t * turns * TAU, wide * min(1, t * 4) * (1 - .30 * t)
                    return np.array([s * (x + .010), y, z]) + d_ * long * t + np.array([cos(a) * k, 0, sin(a) * k])
                yarn(hair, path, .0062, dye * r.uniform(1.1, 1.35), r, loose, 44)
            free.append((n, len(hair.v)))
            for i in range(16):
                a = r.random() * TAU
                loose.append(((bun[0] + s * .03, bun[1] + sin(a) * .100, bun[2] + cos(a) * .092),
                              (s * .2, sin(a) - cos(a) * .8, cos(a) + sin(a) * .8), (s * .3, sin(a), cos(a)), False))
        else:
            guides = lifted(SAMI_SHORT, .13, .20) if s > 0 else lifted(SAMI_LONG, .17, .20)
            at, lie = dress_hair(hair, guides, 1, dye, 8 + (s > 0), .10, .007, loose, 200, 60, locks=40 if s > 0 else 54, over=0, many=18 if s > 0 else 22)
            tousle, many = np.random.default_rng(90 + (s > 0)), 18 if s > 0 else 22
            rows_, wide_ = 9, 24 if s > 0 else 31
            for i in range(rows_ * wide_):                                      # a layered cut: short locks from the crown down, each over the tips of the row below
                row, k = rows_ - 1 - i // wide_, clamp((i % wide_ + r.random()) / wide_)
                a = clamp((row + r.uniform(-.35, .45)) / rows_ * .84, .01, .84)
                back = ease(.16, .42, k)                                        # the fringe is swept, the rest is tousled
                b = min(gathered(k, 1, 8 + (s > 0), many)[1] + .02, a + r.uniform(.22, .36) + .20 * (1 - back))
                lean = (.05 + .30 * back) * sin(k * 15 + a * 8 + s) + r.gauss(0, .03 + .06 * back)       # neighbours lie much the same way
                bend, high = r.gauss(0, .10 + .12 * back), r.uniform(.002, .006) + r.random() ** 6 * .012
                tone, girth = r.uniform(.86, 1.16), r.uniform(.0120, .0200)

                def path(t, k=k, a=a, b=b, lean=lean, bend=bend, high=high):
                    q = a + (b - a) * t
                    way = clamp(gathered(k, q, 8 + (s > 0), many)[0] + (lean * t + bend * t * t) * (b - a), .004, .996)
                    p = at(k, min(1, q))                                        # fuller at the temples, close above the ears
                    return outward(at(way, q), full(p) + .003 + .007 * ease(.10, .15, abs(p[0])) * ease(-.04, .03, p[1]) + high * ease(0, .75, t) - .006 * (1 - ease(0, .2, t)))
                strand_lock(hair, path, lambda t, g=girth: g * (.60 + .40 * sin(pi * min(1, t * 1.6))) * (1 - (.90 - .26 * back) * t ** 2.4), lambda t, g=girth: g * .26 * (1 - .7 * t ** 2.4),
                            MIDDLE, 34, dye * tone, tousle, 12, long=(.42, 1), steps=10, frizz=.0013, stray=.12, tones=(.68, 1.36), shade=np.linspace(.58, 1.12, 12))
                if i % 2:
                    t_ = r.random() * .9
                    p = path(t_)
                    tuft(hair, p, unit(path(t_ + .05) - p), unit(p - MIDDLE), dye, r)
        for i in range(0 if name == 'sami' else 8):
            x, y, z = line[int(r.random() * len(line))]
            loose.append(((x * s + (r.random() - .5) * .03, y + .010 + .02 * r.random(), z + .014),
                          (s * (.3 + .7 * r.random()), -.9 + .5 * r.random(), .35), (s * .3, .3, 1), True))
        if name == 'lina':
            tail, start = Part(), np.array([s * .168, -.058, -.122])

            way = spline([start, (s * .178, -.140, -.098), (s * .188, -.222, -.040), (s * .198, -.292, .030), (s * .206, -.352, .066)])

            def centre(t):
                return way(t)
            u, v = unit(np.array([1, s * .18, -s * .30])), unit(np.array([s * .30, .10, 1]))
            plait(tail, centre, lambda t: (u, v), .0460, dye, 2.35, .82, 7 if s > 0 else 13)
            end = centre(1)
            for i in range(30):                                                 # the loose end below the tie: a soft bell
                a, k, long, tone = r.random() * TAU, math.sqrt((i + .5) / 30), .118 * (.86 + .20 * r.random()), r.uniform(.84, 1.2)
                x, z, bend = cos(a) * k, sin(a) * k, r.uniform(-.012, .012)
                hang_ = (lambda t, x=x, z=z, long=long, bend=bend: end + np.array([
                    x * .012 + s * .05 * long * t + x * .066 * ease(0, .8, t) + bend * sin(t * 5), .012 - long * t * (1 - .10 * k * k),
                    z * .012 + .05 * long * t + z * .058 * ease(0, .8, t) + bend * cos(t * 4)]))
                core = tuple(end - np.array([0, .05, .012]))
                stout = 1.45 if GAME else 1                                     # few hairs in the game: the wool under them does more
                tail.lock(lambda t: hang_(t * (.92 if GAME else .80)), lambda t: .0080 * stout * (1 - .8 * t ** 3), lambda t: .0070 * stout * (1 - .8 * t ** 3), dye * tone * (.80 if GAME else .55), core, *((4, 4) if GAME else (6, 5)))
                strand_lock(tail, hang_, lambda t: .0090 + .0110 * t, lambda t: .0080 + .0090 * t, core, 30, dye * tone,
                            np.random.default_rng(i + 50 * (s > 0)), 9, span=(0, 2), long=(.62, 1), steps=8, frizz=.0026, stray=.16, tones=(.62, 1.44), shade=np.linspace(.60, 1, 9))
            cloth_tie(tail, end + np.array([0, .004, 0]), rgb(d['tie']))
            wild = []
            for i in range(110):
                a, q = r.random() * TAU, r.random()
                wild.append((centre(q) + np.array([cos(a) * .030, 0, sin(a) * .026]), (cos(a) * .5, -1 + 1.4 * r.random(), sin(a) * .5), (cos(a), .2, sin(a)), None if i % 3 else False))
            flyaways(tail, wild, dye, 31 + (s > 0))
            for i in range(90):                                                 # the same halo round the plait
                a, q = r.random() * TAU, .04 + .94 * r.random()
                k = .0460 * (1 - .18 * q)
                out = u * cos(a) + v * sin(a)
                wisps(tail, centre(q) + u * cos(a) * k * .62 + v * sin(a) * k * .48, out + np.array([0, r.uniform(-.3, .3), 0]),
                      np.array([0, 1., 0]) if i % 2 else np.cross(out, (0, 1, 0)), r.uniform(.035, .055), r.uniform(.016, .028), dye, r)
            kids.append((tail.move(HEAD_MATRIX), 'PlaitL' if s > 0 else 'PlaitR', in_head(start)))
    rounded(hair, name)
    halo(hair, dye, 40 + len(name))
    crown = random.Random(60 + len(name))
    for i in range(480):                                                        # hairs that have come loose and stand in the light all round the head
        a, up = crown.random() * TAU, crown.uniform(-.55, 1)
        out = unit(np.array([cos(a) * math.sqrt(1 - up * up), up, sin(a) * math.sqrt(1 - up * up)]))
        if out[2] > .30 and up < .55 or up < .15 and out[2] > -.15:             # none over the face or the ears
            continue
        hit = SKIN['tree'].ray_cast(Vector(MIDDLE + out * .6), Vector(-out))[0]
        hit = np.array(hit) - np.array([0, 0, np.interp(hit[1], *np.array(sorted(BEHIND[name])).T) * ease(.030 if hit[1] > .06 else -.030, -.120, hit[2])])
        loose.append((outward(hit, full(hit) + (.008 if hit[1] > .10 else .017)), np.cross(out, unit(np.array([crown.gauss(0, 1), crown.gauss(0, 1), crown.gauss(0, 1)]))), out, 'crown'))
    flyaways(hair, loose, dye, 5)
    for i, p in enumerate(hair.v):                                              # sun and hands have worn the top lighter than the nape
        k = ease(.09, .215, p[1]) * (1 - (.30 if name == 'noor' else .52) * ease(-.04, -.16, p[2]))
        brow_ = (0 if any(a <= i < b for a, b in free) else .38) * ease(.03, .10, p[2]) * ease(.0, .06, p[1]) * (1 - ease(.09, .17, p[1]))         # and the hairline lies in its own shade
        hair.c[i] = np.clip(np.asarray(hair.c[i], float) * (1 - brow_ + dict(noor=1.9, lina=2.7, sami=1.7)[name] * k) * np.array([1 - .06 * k, 1, 1 - .04 * k] if name == 'noor' else [1 + .03 * k, 1, 1 - .11 * k]), 0, 1)
    hair.v = list(tucked(np.array([np.asarray(q, float) for q in hair.v]), d['ears']))
    o = wool_object(hair.move(HEAD_MATRIX), 'Hair', HEAD_AT, head)
    for part, kid, pivot in kids:
        wool_object(part, kid, pivot, o)


def build_glasses(surface, head):
    """Round brass wire: a ring for each eye, a low arched bridge, pads on the nose, a hinge block at each temple and straight arms to the ears."""
    z, objects, rest = surface(0, EYE[1] + .016) + .0045, [], Part()
    wire = lambda way, thick, steps, sides=6: rest.lock(way, lambda t: thick, lambda t: thick, rgb(BRASS), (0, 0, 0), steps, sides, mat='brass')
    middle = EYE[1] - .008
    for s in (-1, 1):
        bpy.ops.mesh.primitive_torus_add(major_radius=.0572 * HEAD * SIZE, minor_radius=.0028 * HEAD * SIZE, major_segments=48, minor_segments=8,
                                         rotation=(pi / 2, 0, s * .20))
        o = bpy.context.object
        bpy.ops.object.transform_apply(location=False, rotation=True)
        o.data.transform(Matrix.Translation(blender(in_head((s * (EYE[0] + .005), middle, z - .007)) - np.array(HEAD_AT))))
        o.data.attributes.new('Dye', 'FLOAT_COLOR', 'POINT').data.foreach_set(
            'color', np.tile(np.append(rgb(BRASS), 1), len(o.data.vertices)).astype(np.float32))
        o.data.materials.append(MATERIALS['brass'])
        bpy.ops.object.shade_smooth()
        objects.append(o)
        wire(spline([(s * .146, middle + .007, z - .030), (s * .166, middle + .011, .100), (s * .184, middle + .018, .052), (s * .190, middle + .012, -.008)]), .0025, 20)
        square = lambda t: .0052 * (1 - abs(2 * t - 1) ** 9) ** .5                # the hinge
        rest.lock(lambda t: np.array([s * (.1340 + .0150 * t), middle + .006 + .001 * t, z - .0180 - .0140 * t]), square, square, rgb(BRASS), (0, 0, 0), 8, 6, mat='brass')
        pad = lambda t: .0030 * math.sqrt(max(0, 1 - (2 * t - 1) ** 2)) + .0004
        rest.lock(lambda t: np.array([s * (.0268 + .0030 * t), middle - .004 - .015 * t, z - .0050 - .0020 * t]), pad, lambda t: pad(t) * .6, rgb(BRASS), (0, 0, 0), 6, 6, mat='brass')
    wire(lambda t: np.array([.0250 * (2 * t - 1), middle + .0085 + .0085 * math.sqrt(max(0, 1 - (2 * t - 1) ** 2)), z + .004 - .006 * (2 * t - 1) ** 2]), .0026, 16)
    objects.insert(0, to_object(rest.move(HEAD_MATRIX), 'Glasses', HEAD_AT))
    o = join('Glasses', objects)
    o['pivot'] = list(HEAD_AT)
    hang(o, head)


# ------------------------------------------------------------------------------------------------- the clothes and the body
CHESTS = dict(girl=[(.150, .640, .122), (.150, .690, .124), (.150, .750, .124), (.151, .805, .118), (.148, .845, .105), (.117, .873, .088), (.074, .886, .070)],
              boy=[(.168, .575, .146), (.162, .650, .141), (.154, .720, .133), (.148, .785, .121), (.138, .826, .105), (.112, .858, .088), (.074, .880, .070)])
SEAT = [(.166, .612, .140), (.178, .565, .146), (.188, .500, .152), (.189, .440, .146), (.189, .374, .134)]
BODY = {}


def thigh(y):
    """One trouser leg at this height: how far its cloth lies outwards, inwards and to the front from its own middle."""
    wide = .0935 * (.93 + .07 * ease(.46, .37, y))
    return wide - .0040 * ease(.36, .19, y), LEG_X - .0150 * ease(.374, .20, y), (wide - .0125 * ease(.36, .17, y)) * (1.07 + .27 * ease(.17, .42, y))


@functools.lru_cache(None)
def pulls(s):
    """The creases of one leg: round from the front to the outer side, height, slant, how far round, depth. They fan out from the crotch and sag above the turn-up."""
    r = random.Random(23 + s)
    return [(a + r.uniform(-.18, .18), y + r.uniform(-.008, .008), slant + r.uniform(-.010, .010), far * r.uniform(.85, 1.2), deep * r.uniform(.8, 1.15)) for a, y, slant, far, deep in (
        (-.45, .398, -.030, .75, .9), (-.35, .368, -.046, .85, 1.), (.55, .338, -.020, .55, .6), (-.70, .326, -.030, .50, .7), (.05, .292, .016, .70, .55),
        (-.55, .252, .020, .60, .7), (.45, .232, -.016, .75, .9), (-.30, .206, .012, .80, .8), (1.55, .330, .030, .50, .6), (1.65, .250, -.024, .60, .7), (1.40, .207, .010, .50, .7),
        (2.70, .404, .024, .60, .8), (-2.60, .372, -.030, .70, 1.), (2.60, .345, .030, .70, .9), (-2.75, .300, -.018, .75, .8), (2.75, .262, .020, .65, 1.), (-2.50, .232, .012, .65, .8), (2.60, .206, -.012, .70, .9))]


def drape(b, y, s):
    """How the cloth of a leg lies at this place: below 0 in a crease, above 0 on the fold beside it."""
    h = 0
    for a, at, slant, far, deep in pulls(s):
        round_ = (b * s - a + pi) % TAU - pi
        q, k = (y - at - slant * round_) / .0082, exp(-(round_ / far) ** 2) * deep
        if k > .02 and -4 < q < 7:
            h += k * (.55 * exp(-((q - 2.3) / 1.5) ** 2) - exp(-abs(q * (1.5 if q > 0 else .75)) ** 1.3))
    return clamp(h, -1.1, .8)


def leg_cloth(b, y, s, tuck=0.):
    """A place on one leg, seen from the hip's own middle; b goes round from the front."""
    out, inn, deep = thigh(y)
    off = .0058 * drape(b, y, s) * ease(.425, .395, y) + crumple(b, .9 * y, 4 + s, .0016) - .025 * clamp(y - .386, -.03, .03) + .0030 * exp(-((y - .200) / .020) ** 2)
    k = math.sqrt(max(0, 1 - (.8 * tuck) ** 2)) * (1 - .10 * ease(.186, .172, y))
    return np.array([sin(b) * ((out if sin(b) * s > 0 else inn) + off) * k, y - .40, cos(b) * (deep + off) * k])


def both_legs(a, y):
    """The outline of the two legs together in direction a, and where on its leg that is; they part in a groove, not in a hollow."""
    (out, _, deep), x, z = thigh(y), abs(sin(a)), cos(a)
    for r in (out, LEG_X * (1.02 + 1.3 * ease(.372, .412, y))):
        p, q = (x / r) ** 2 + (z / deep) ** 2, LEG_X * x / r ** 2
        root = q * q - p * ((LEG_X / r) ** 2 - 1)
        if root >= 0:
            far = (q + math.sqrt(root)) / p
            if (far * x >= LEG_X) == (r == out):
                return far, math.atan2((far * x - LEG_X) / r, far * z / deep)
    return .05, 0.


def cut(name):
    """Who is dressed: her chest as a curve and as rows to look widths up in."""
    BODY['chest'] = spline(CHESTS['boy' if name == 'sami' else 'girl'])
    BODY['rows'] = np.array([BODY['chest'](i / 400) for i in range(401)])
    seat = spline(SEAT)
    BODY['seat'] = np.array([seat(i / 400) for i in range(401)])[::-1]


def behind(p):
    """The same place on her back: turned half round, so stitches still look outwards."""
    return p * np.array([-1, 1, -1])


def bodice(a, y, lift=0., of='rows'):
    x, z = (np.interp(y, BODY[of][:, 1], BODY[of][:, i]) for i in (0, 2))
    z += .020 * ease(.62, .70, y) * (cos(a) < 0) * (of == 'rows')              # the back is rounder than the chest
    return np.array([sin(a) * (x + lift), y, cos(a) * (z + lift)])


def on_chest(x, y, lift=0., of='rows'):
    return bodice(math.asin(clamp(x / bodice(pi / 2, y, 0, of)[0], -1, 1)), y, lift, of)


def neckline(part, climb=.040):
    """The neck of the clothes climbs behind, as on the sheets: chest, collar and straps lean together."""
    p = np.array(part.v, float)
    p[:, 1] += climb * glide(.780, .890, p[:, 1]) * glide(.070, -.080, p[:, 2])
    part.v = list(p)


def crumple(a, y, seed, deep=.0028):
    """Soft creases in worn linen: long slanting folds that run into one another."""
    return deep * (.6 * sin(y * 62 + 2.2 * sin(a * 2 + seed) + seed) + .4 * sin(y * 104 - 1.7 * sin(a * 3 + seed * 2) + 2) + .35 * sin(a * 7 + y * 40 + seed))


@functools.lru_cache(None)
def creases(at):
    """Where the skirt falls in: a place on the round, how far down it runs, how deep, and which way it drifts."""
    r, out, a = random.Random(int(at * 1000)), [], -pi
    while a < pi - .12:
        out.append((a, r.choice((.35, .50, .70, .90, 1.15, 1.40)) * r.uniform(.9, 1.1), r.uniform(.55, 1), r.uniform(-.10, .10), r.choice((-1, 1))))
        a += r.uniform(.13, .30)
    return out


@functools.lru_cache(None)
def crowd(at, v, first, last):
    """Where the columns of the skirt stand at depth v: close together along each crease, so that a narrow fold is drawn and not smeared."""
    a, w = np.linspace(first, last, 1400), 1
    for c, long, deep, drift, turned in creases(at):
        far = (a - c - drift * v + pi) % TAU - pi - .012 * turned
        w = w + 2.6 * deep * np.exp(-(far / .045) ** 2) * ease(long + .30, long, v)
    sums = np.concatenate([[0], np.cumsum(np.broadcast_to(w, a.shape)[1:])])
    return sums / sums[-1], (a - first) / (last - first)


def fold(d, a, v):
    """Gathered cloth: short crisp pleats at the seam, and out of them a few deep creases, each of its own length."""
    sway, at = d['sway']
    fine = sin(a * 37 + sway * 2 * sin(3 * a + at)) * (.7 + .3 * sin(a * 9 + at)) * ease(.30, .02, v)
    broad = (.75 * sin(a * 11 + 1.1 * sin(2 * a + at)) + .25 * sin(a * 19 + at)) * ease(.20, .85, v)
    wide, fall = .020 + .028 * power(v, .8), 0
    for c, long, deep, drift, turned in creases(at):                            # steep on one side, where the cloth folds over, and slow on the other
        far = ((a - c - drift * v + pi) % TAU - pi) / (wide * (.45 + .55 * ease(long + .18, long - .30, v))) * turned
        if -1.6 < far < 4 and v < long + .2:
            fall += deep * exp(-abs(far * (1.9 if far < 0 else .85)) ** 1.15) * ease(long + .18, long - .22, v)
    fall = min(1.2, fall) * (.55 + .45 * ease(0, .22, v))
    deep = .34 + .62 * fine + .42 * broad - 1.75 * fall + .24 * crumple(a, d['sway'][0] + .4 * v, at, 1.) * min(1, v * 4)
    return deep, .0062 * fine + broad * (.0040 + .0100 * power(v, .55)) - .0215 * fall


def valley(deep, v):
    """Between two pleats the cloth is dark, most where they are drawn together."""
    return 1 - min(.80, (.60 - .14 * v) * power(.55 - .75 * deep, 1.35))


def flare(v):
    return .1525 + .1240 * power(v, .62)


def skirt(d, a, y, lift=0., share=1.):
    v = clamp((SEAM_AT - y) / (SEAM_AT - HEM), 0, 1.15)
    deep, off = fold(d, a, v)
    r = flare(v) * (1 - d.get('narrow', 0) * v) + share * off + crumple(a, y, d['sway'][1], .0016) * min(1, v * 3) + lift
    return np.array([sin(a) * r, y + .005 * deep * v ** 3, cos(a) * r * DEEP + d['lean'] * power(v, .6)])


def lace(part, cols, at, scallops, dye, rows=3, wrap=False):
    part.grid(cols, rows, at, 'lace', dye, (scallops, 1), wrap)


def roll(work, at, cols, fat, dye, tall=1.5, wrap=False):
    """Cloth has thickness: a turned hem along at(u)."""
    work.grid(cols, 5, lambda u, v: at(u) + np.array([0, -sin(v * TAU) * fat * tall, 0]) + unit(at(u) * np.array([1, 0, 1])) * cos(v * TAU) * fat,
              'linen', dye, (cols / 9, .2), wrap)


def button(part, p, out, r, dye):
    """A small turned button: a rim, a hollow, two dark holes."""
    out = unit(out)
    side = unit(np.cross((0, 1., 0), out))
    up = np.cross(out, side)

    def disc(u, v):
        k, a = 1 - v, u * TAU
        rise = r * (.30 - .16 * exp(-(k / .55) ** 4) - .34 * max(0, k - .86) / .14)
        return p + (side * cos(a) + up * sin(a)) * k * r + out * rise
    n = len(part.f)
    part.grid(16, 6, disc, 'thread', dye, (1, 1), True, lambda u, v: 1.25 if .12 < v < .34 else .80)
    part.f[n:], part.uv[n:] = [f[::-1] for f in part.f[n:]], [q[::-1] for q in part.uv[n:]]
    part.stitches([(p + (side * k + up * m) * r * .30 + out * r * .17, p + (side * k + up * m) * r * .13 + out * r * .17, out, r * .11, rgb('1c120d')) for k in (-1, 1) for m in (-1, 1)])


def build_dress(d, torso):
    """A skirt gathered to the bodice, an apron panel of the same cloth on its folds, a sewn garland, lace under the hem."""
    C = {k: rgb(v) for k, v in d.items() if isinstance(v, str) and k != 'face'}
    noor = d is DOLLS['noor']
    ends = APRON_HEM if noor else APRON_HEM + .019                             # Lina's apron is the shorter one
    cage = Part().grid(160, 13, lambda u, v: skirt(d, u * TAU, SEAM_AT - v * (SEAM_AT - HEM)), 'linen', C['dress'],
                       (1.8 / LINEN_TILE, .40 / LINEN_TILE), True, lambda u, v: valley(fold(d, u * TAU, v)[0], v),
                       lambda u, v: float(np.interp(u, *crowd(d['sway'][1], v, 0, TAU))))

    def reach(y):
        return 1.16 - .26 * (SEAM_AT - y) / (SEAM_AT - ends)

    def apron(s, y, lift=0.):
        v = clamp((SEAM_AT - y) / (SEAM_AT - ends), 0, 1.1)
        return skirt(d, s * reach(y), y, .0012 + .0085 * power(v, .6) + .0045 * v ** 4 + lift, .85)

    def sewn(x, y, lift=.0012):                                                # a place on the apron, x from its middle
        v = (SEAM_AT - y) / (SEAM_AT - HEM)
        r = flare(v) * (1 - d.get('narrow', 0) * v) + .008
        return apron(math.asin(clamp(x / r, -1, 1)) / reach(y), y, lift)
    front = Part().grid(84, 13, lambda u, v: apron(u * 2 - 1, SEAM_AT - v * (SEAM_AT - ends)), 'linen', C['dress'],
                        (.62 / LINEN_TILE, .36 / LINEN_TILE), shade=lambda u, v: valley(fold(d, (u * 2 - 1) * (1.16 - .26 * v), v)[0], v),
                        along=lambda u, v: float(np.interp(u, *crowd(d['sway'][1], v * .904, -1.16 + .26 * v, 1.16 - .26 * v))))
    work = Part()
    roll(work, lambda u: skirt(d, u * TAU, SEAM_AT + .0005, .0004), 72, .0026, C['dress'] * .80, 1.2, True)
    roll(work, lambda u: skirt(d, u * TAU, HEM + .003), 110, .0038, C['dress'], 1.5, True)
    roll(work, lambda u: apron(u * 2 - 1, ends + .003, .0006), 60, .0032, C['dress'])
    for k in (-1, 1):                                                           # the apron's sides are turned too, and cast a line of shade
        work.grid(3, 16, lambda u, v, k=k: apron(k * (1 + .006 * sin(u * pi)), SEAM_AT - .004 - v * (SEAM_AT - ends - .006), .0014 - .0095 * u * min(1, v * 3)),
                  'linen', C['dress'] * .92, (.05, 2.4))
    lace(work, 132, lambda u, v: skirt(d, u * TAU, HEM + .004 - .046 * v, .0034 + .0020 * v), 40, C['trim'] * 1.08, 3, True)
    work.stitches(running(lambda x, t: sewn(x, ends + .017 + t, .0008), -.205, .205, 30, .0013, C['trim'] if noor else C['seam']))
    for k in (-.945, .945):
        work.stitches(running(lambda t, o, k=k: apron(k + o / .26, SEAM_AT - t, .0008), .014, SEAM_AT - ends - .018, 22, .0012, C['trim'] if noor else C['seam']))
    ink = (C['leaf'], C['petal'], C['heart'])
    if noor:
        work.stitches(flower(sewn, 0, .401, .0290, 7, C['petal'], C['heart']))
        for k in (-1, 1):
            work.stitches(twig(sewn, k, [(.028, .394), (.050, .397), (.070, .407), (.082, .420)], [(.050, .399, 98, .0240), (.036, .392, -48, .0220), (.062, .400, -40, .0220)], [(.083, .426, .0110, 5)], ink))
            work.stitches(twig(sewn, k, [(.072, .407), (.090, .405), (.106, .394), (.116, .388)], [(.098, .399, 60, .0190), (.094, .402, -78, .0190)], [(.133, .413, .0220, 6)], ink))
            work.stitches(twig(sewn, k, [(.139, .436), (.141, .456), (.140, .480), (.139, .492)], [(.141, .452, 130, .0230), (.141, .454, 38, .0230), (.140, .476, 45, .0150)], [(.139, .500, .0110, 5)], ink))
    else:
        work.stitches(flower(sewn, 0, .404, .0290, 8, C['petal'], C['heart']))
        for k in (-1, 1):
            work.stitches(twig(sewn, k, [(.028, .402), (.055, .401), (.078, .402)], [(.036, .402, 38, .0230), (.036, .401, -38, .0230)], [(.096, .403, .0180, 6)], ink))
            work.stitches(twig(sewn, k, [(.112, .402), (.122, .404), (.132, .410)], [(.112, .403, 80, .0190), (.114, .401, -30, .0190)], [(.148, .414, .0210, 7)], ink))
            work.stitches(twig(sewn, k, [(.147, .436), (.146, .460)], [(.147, .436, 145, .0185), (.147, .436, 38, .0185)], [(.145, .478, .0165, 6)], ink))
            work.stitches(twig(sewn, k, [(.143, .496), (.140, .512), (.138, .526)], [(.142, .503, 140, .0180), (.142, .503, 35, .0180), (.139, .518, 128, .0150), (.139, .518, 48, .0150), (.138, .524, 92, .0150)], [], ink))

    def back(x, y):                                                             # the opening behind goes on into the skirt
        return skirt(d, pi + x / .2, y, .0010)
    work.stitches([sew(back, 0, SEAM_AT - .006 - i * .019, 0, SEAM_AT - .023 - i * .019, .0013, C['seam']) for i in range(20)])
    at = (0, WAIST, 0)
    hang(join('Dress', [to_object(cage, 'Skirt', at, 1), to_object(front, 'Apron', at, 1), to_object(work, 'Work', at)]), torso)


def build_overalls(d, torso):
    """Sami: dungarees with a bib, a sewn pocket, a waistband gathered behind, and straps that cross on his back."""
    C, at = {k: rgb(v) for k, v in d.items() if isinstance(v, str) and k != 'face'}, (0, WAIST, 0)
    shape, top, low = spline(SEAT), .620, .574

    def gather(a):                                                              # only behind
        return sin(a * 26) * ease(.35, .75, -cos(a))

    def round_(a, y):                                                           # the cloth of the seat in direction a, at height y
        (x, z), v = (np.interp(y, BODY['seat'][:, 1], BODY['seat'][:, i]) for i in (0, 2)), clamp((.612 - y) / .238)
        off = .0085 * gather(a) * max(0, 1 - v * 2.0) + crumple(a, y, 1.3, .0022) * min(1, v * 4)
        (far, b), low_ = both_legs(a, y), ease(.545 - .035 * (cos(a) < 0), .400 - .012 * (cos(a) < 0), y)
        s = 1 if sin(a) >= 0 else -1
        far += .0058 * drape(b * s, y, s) * ease(.425, .395, y) + crumple(b * s, .9 * y, 4 + s, .0016) + .025 * clamp(y - .386, -.03, .03)
        far *= math.sqrt(1 - (.8 * clamp((.370 - y) / .020)) ** 2)              # its end turns in under the legs
        return np.array([sin(a) * ((x + off) * (1 - low_) + far * low_), y, cos(a) * ((z + off) * (1 - low_) + far * low_)])

    def seat(u, v):
        y = shape(v)[1]
        return round_(u * TAU, y - .024 * ease(.46, .374, y))

    def on_seat(x, y, lift=.0012, way=0.):                                      # the place on it that lies x to the side; way = pi behind
        a = way
        for _ in range(8):
            p = round_(a, y)
            a += (x - p[0]) / p[2]
        return p + unit(p * np.array([1, 0, 1])) * lift

    def worn_blue(u, v):
        a, y = u * TAU, shape(v)[1]
        y -= .024 * ease(.46, .374, y)
        s = 1 if sin(a) >= 0 else -1
        return (1 + .42 * min(0, drape(both_legs(a, y)[1] * s, y, s)) * ease(.425, .395, y)) * (1 - .22 * max(0, -gather(a)) * max(0, 1 - v * 2.0))
    soft = Part().grid(120, 22, seat, 'linen', C['dress'], (1.12 / LINEN_TILE, .30 / LINEN_TILE), True, shade=worn_blue)
    work = Part()

    def belt(a, y, lift=0.):
        k = (top - y) / (top - low)
        x, z = .1662 + .0090 * k + .0010 * sin(clamp(k) * pi) + lift + .0045 * (1 + gather(a)) * ease(.35, .75, -cos(a)), .1445 + .0050 * k + .0010 * sin(clamp(k) * pi) + lift + .0045 * (1 + gather(a)) * ease(.35, .75, -cos(a))
        return np.array([sin(a) * x, y, cos(a) * z])
    work.grid(110, 5, lambda u, v: belt(u * TAU, top - v * (top - low), .0020 * min(1, v * 8, (1 - v) * 8)), 'linen', C['dress'], (1.08 / LINEN_TILE, .046 / LINEN_TILE), True)
    for y in (top - .008, low + .008):
        work.stitches(running(lambda s, t, y=y: belt(s, y + t, .0026), -1.45, 1.45, 46, .0010, C['seam']))

    def half(y):
        return .110 + .046 * power((.804 - y) / (.804 - top), 1.5)

    def bib(u, v):
        y = .804 - (.804 - top + .006) * v
        return on_chest((u * 2 - 1) * half(y), y, .0070 - .0055 * power(abs(u * 2 - 1), 14))
    work.grid(24, 10, bib, 'linen', C['dress'], (.24 / LINEN_TILE, .17 / LINEN_TILE))
    roll(work, lambda u: on_chest((u * 2 - 1) * .109, .802, .0050), 24, .0034, C['dress'])
    front = lambda x, y, lift=.0082: on_chest(x, y, lift)
    work.stitches(running(lambda x, t: front(x, .794 + t), -.104, .104, 26, .0010, C['seam']))
    for k in (-1, 1):
        work.stitches(running(lambda t, o, k=k: front(k * (half(.804 - t) - .011) - o, .804 - t), .012, .175, 22, .0010, C['seam']))

    def lip(x):                                                                 # the pocket's lower edge comes to a blunt point
        return .632 + .026 * power(abs(x) / .077, 1.1)

    def pocket(u, v):
        x = (u * 2 - 1) * (.077 - .003 * v)
        edge = min(1, u * 22, (1 - u) * 22, v * 22, (1 - v) * 22)
        return front(x, .742 - v * (.742 - lip(x)), .0078 + .0030 * edge)
    work.grid(20, 12, pocket, 'linen', C['dress'] * 1.04, (.155 / LINEN_TILE, .11 / LINEN_TILE), shade=lambda u, v: .80 if min(u, 1 - u, v, 1 - v) < .02 else 1)
    pin = lambda x, y: front(x, y, .0114)
    for y in (.7375, .7265):
        work.stitches(running(lambda x, t, y=y: pin(x, y + t), -.070, .070, 18, .0010, C['seam']))
    work.stitches(running(lambda x, t: pin(x, lip(x) + .0065 + t), -.070, .070, 19, .0010, C['seam']))
    for k in (-1, 1):
        work.stitches(running(lambda t, o, k=k: pin(k * .0715 - o, .738 - t), .006, .076, 10, .0010, C['seam']))
    star = [((k * .001, m * .001), (k * .0225, m * .0225)) for k in (-1, 1) for m in (-1, 1)]
    for k in (-1, 1):                                                           # a snow star: a cross, and an arrow to it from each side
        star += [((k * .050, 0), (k * .030, 0)), ((k * .030, 0), (k * .042, .011)), ((k * .030, 0), (k * .042, -.011)),
                 ((k * .0005, .0215), (k * .0115, .0325)), ((k * .0005, -.0215), (k * .0115, -.0325))]
    work.stitches([sew(pin, a[0], .690 + a[1], b[0], .690 + b[1], .0019, C['mark']) for a, b in star])
    for k in (-1, 1):                                                           # the side pockets' mouths; the seam before and behind
        way = spline([(k * .108, .566, 0), (k * .126, .528, 0), (k * .152, .503, 0), (k * .186, .490, 0)])
        work.stitches([sew(on_seat, *way(i / 11)[:2], *way((i + .62) / 11)[:2], .0013, C['seam']) for i in range(11)])
    for turned in (False, True):
        place = (lambda x, y: on_seat(x, y, way=pi)) if turned else on_seat
        work.stitches([sew(place, 0, .568 - i * .017, 0, .553 - i * .017, .0014, C['dress'] * .55) for i in range(8 if turned else 9)])
    work.stitches([sew(on_seat, x, y, x_, y_, .0012, C['seam']) for (x, y), (x_, y_) in
                   [((.030, .566 - i * .016), (.030, .556 - i * .016)) for i in range(6)] + [((.029, .470), (.022, .458)), ((.018, .454), (.008, .447))]])
    for k in (-1, 1):                                                           # from the button on the bib over the shoulder, across his back, to the other hip
        rest = [(k * .099, .776, 1, .0030), (k * .102, .800, 1, .0050), (k * .107, .828, 1, .0100)]
        over = [(k * .094, .848, -1, .0100), (k * .064, .812, -1, .0095), (k * .030, .771, -1, .0100), (k * .001, .736, -1, .0135 if k > 0 else .0090),
                (-k * .050, .672, -1, .0120), (-k * .080, .622, -1, .0170), (-k * .092, .585, -1, .0190)]

        def outwards(p):                                                        # square to his chest at this place, a little flatter over the shoulder
            def f(q):
                x, z = (np.interp(q[1], BODY['rows'][:, 1], BODY['rows'][:, i]) for i in (0, 2))
                return (q[0] / x) ** 2 + (q[2] / z) ** 2
            e = .004
            g = np.array([f(p + e * np.eye(3)[i]) - f(p - e * np.eye(3)[i]) for i in range(3)])
            return unit(unit(g) + np.array([0, .45 * ease(.80, .86, p[1]), 0]))

        def lay(x, y, way, lift):
            p = on_chest(x, y) * np.array([1, 1, way])
            return p + outwards(p) * lift
        line = spline([lay(*q) for q in rest] + [np.array([k * .108, .8790, -.004])] + [lay(*q) for q in over])

        def strap(v, off, lift=0.):
            p, along = line(v), unit(line(min(1, v + .01)) - line(max(0, v - .01)))
            out = outwards(p)
            side = unit(np.cross(along, out))
            return p + side * off + unit(np.cross(side, along)) * lift
        broad = lambda v: .0240 * (1 - .9 * ease(.978, 1.004, v))                # the end behind is cut to a blunt point
        for face, rise in ((1, .0016), (-1, -.0012)):
            n = len(work.f)
            work.grid(52, 4, lambda u, v: strap(u, (v * 2 - 1) * broad(u), rise * (1 - (v * 2 - 1) ** 6)), 'linen', C['dress'] * (1 if face > 0 else .7), (.46 / LINEN_TILE, .043 / LINEN_TILE))
            if face > 0:
                a, b, c = (work.v[i] for i in work.f[n + 8][:3])
                flip = np.dot(np.cross(b - a, c - a), a - np.array([a[0] * .6, .74, 0])) < 0
            if flip == (face > 0):
                work.f[n:], work.uv[n:] = [f[::-1] for f in work.f[n:]], [q[::-1] for q in work.uv[n:]]
        for o in (-.0192, .0192):
            work.stitches([(strap(i / 56, o, .0020), strap((i + .56) / 56, o, .0020), unit(strap(i / 56, 0, 1) - strap(i / 56, 0)), .0010, C['seam']) for i in range(3, 54)])
        button(work, front(k * .099, .781, .0105), np.array([k * .12, .05, 1]), .0168, C['button'])
        work.stitches([sew(front, k * .100, .765, k * .101, .753, .0016, C['trim'])])                                   # the loop that holds it
        button(work, strap(.945, 0, .0028), strap(.945, 0, 1) - strap(.945, 0), .0148, C['button'])
    neckline(work, .014)
    hang(join('Overalls', [to_object(soft, 'Seat', at, 1), to_object(work, 'Work', at)]), torso)


def build_torso(name, d, root):
    C, at, boy = {k: rgb(v) for k, v in d.items() if isinstance(v, str) and k != 'face'}, (0, WAIST, 0), name == 'sami'
    cloth, chest = C['shirt' if boy else 'dress'], BODY['chest']

    def body(u, v):
        a, (x, y, z) = u * TAU, chest(1 - v)
        off = crumple(a, y, 3.1 if boy else 1.7, .0020 if boy else .0009) * ease(0, .25, v)
        return np.array([sin(a) * (x + off), y, cos(a) * (z + off)])
    top = Part().grid(48, 12, body, 'linen', cloth, (.86 / LINEN_TILE, .28 / LINEN_TILE), True)
    neckline(top, .014 if boy else .040)
    work = Part()
    work.grid(24, 4, lambda u, v: np.array([sin(u * TAU) * (.062 + .008 * v), .945 - .070 * v, cos(u * TAU) * (.060 + .006 * v)]),
              'bisque', C['skin'], wrap=True)
    work.grid(36, 4, lambda u, v: np.array([sin(u * TAU) * (.0725 + .0065 * v + .0030 * sin(v * pi)), .8915 - .0190 * v,
                                            cos(u * TAU) * (.0685 + .0075 * v + .0030 * sin(v * pi))]), 'linen', cloth, (3.4, .17), True)
    front = lambda x, y, lift=.0012: on_chest(x, y, lift)
    if boy:                                                                     # a slit at the neck, held by one button
        slit = lambda x, y, lift: front(x, y, lift) + np.array([0, 0, .0040 * ease(.868, .888, y)])       # it lies over the band at the neck
        work.grid(6, 6, lambda u, v: slit((u * 2 - 1) * .0110 * (1 - v) ** .9, .8930 - .032 * v, .0020), 'bisque', C['skin'] * .62)
        for k in (-1, 1):
            work.grid(10, 4, lambda u, v, k=k: slit(k * (.0104 * (1 - u) ** .9 + .0060 * (v if k < 0 else 1 - v)), .8936 - .034 * u, .0014 + .0030 * sin(v * pi) ** .7), 'linen', cloth * 1.03, (.1, .03))
            work.stitches([sew(front, k * .0185, .866 - i * .0105, k * .0185, .860 - i * .0105, .0009, cloth * .66) for i in range(8)])
        button(work, front(0, .8490, .0026), np.array([0, .45, 1]), .0118, rgb('b5a58d'))
        neckline(work, .014)
        return hang(join('Torso', [to_object(top, 'Bodice', at, 1), to_object(work, 'Work', at)]), root)

    def collar(u, v):                                                           # lace lying on the shoulders, open behind
        a = (u * 2 - 1) * (pi - .05)
        x, z, rows = .0710 + .0450 * v, .0670 + .0300 * v, BODY['rows'][BODY['rows'][:, 1] > .80]
        rows = rows[np.argsort(rows[:, 0])]
        side, before = np.interp(x, rows[:, 0], rows[:, 1]), np.interp(z, *rows[np.argsort(rows[:, 2])][:, [2, 1]].T)
        cloth = side + (before - side) * cos(a) ** 2 + .0045 + .0012 * sin(a * 9)
        return np.array([sin(a) * x, .8960 + (min(cloth, .8960) - .8960) * ease(0, .45, v), cos(a) * z])
    lace(work, 76, collar, 20, C['trim'] * 1.45, 4)
    roll(work, lambda u: collar(u, 0), 40, .0030, C['trim'] * 1.3, 1.2)
    ink, noor = (C['leaf'], C['petal'], C['heart']), name == 'noor'
    for k in (-1, 1):
        if noor:
            work.stitches(crochet(lambda t, o, k=k: front(k * (.1000 + .0060 * (t - .686) / .17) - o, t, .0020), .690, .872, 18, .0044, .0023, C['trim'] * 1.3))
        else:
            work.stitches(crochet(lambda t, o, k=k: front(k * (.0890 + .0060 * (t - .686) / .17) - o, t, .0016), .690, .873, 17, .0042, .0014, C['seam'] * 1.7))
        if noor:
            work.stitches(twig(front, k, [(.029, .782), (.046, .796), (.060, .810), (.071, .822)], [(.044, .796, 88, .0250), (.040, .783, -28, .0250), (.010, .756, -38, .0240)], [(.073, .826, .0100, 5)], ink))
            work.stitches(twig(front, k, [(.050, .799), (.062, .797), (.070, .794)], [], [(.077, .793, .0090, 5)], ink))
        else:
            work.stitches(twig(front, k, [(.021, .808), (.036, .822), (.050, .834)], [(.032, .819, 95, .0175), (.032, .817, 0, .0165), (.047, .831, 82, .0175), (.047, .831, 12, .0175), (.049, .834, 46, .0150)], [], ink))
            work.stitches(twig(front, k, [(.001, .737), (.018, .744), (.036, .757)], [(.013, .742, 78, .0150), (.014, .742, -12, .0165), (.033, .754, 98, .0170), (.034, .755, 22, .0170)], [(.048, .788, .0145, 6)], ink))
    if noor:
        work.stitches(twig(front, 1, [(0, .757), (0, .748), (0, .738)], [], [], ink) + [knot(front, x, y, C['heart'] * .86, .0042) for x, y in ((0, .7335), (.0042, .7295), (-.0042, .7295), (0, .7255))])
    else:
        work.stitches(twig(front, 1, [(0, .758), (0, .742), (0, .722)], [], [(0, .832, .0160, 7)], ink))
    work.stitches(flower(front, 0, .788, .0300 if noor else .0285, 7 if noor else 8, C['petal'], C['heart']))
    back = lambda x, y: behind(on_chest(x, y, .0010))
    work.stitches([sew(back, .004, .866 - i * .017, .004, .851 - i * .017, .0014, C['seam']) for i in range(11)])
    work.stitches([sew(back, -.006, y, .010, y, .0034, C['dress'] * .86) for y in (.835, .775, .712)])
    neckline(work)
    return hang(join('Torso', [to_object(top, 'Bodice', at, 1), to_object(work, 'Work', at)]), root)


def hand_bones(s):
    """The hand as rounded cones (from, to, first and last radius): wrist and palm, four fingers curling in, the thumb on the inner side."""
    palm = [((0, .008, 0), (0, -.008, 0), .0240, .0245)]                        # a ball inside the forearm's end, so the wrist can bend
    fingers = []
    for i, long in enumerate((.044, .053, .051, .041)):                         # from the one beside the thumb outwards
        x = s * (i - 1.5)
        palm.append(((x * .0080, -.006, .001), (x * .0190, -.047, -.0010), .0202, .0108))
        way = [np.array([x * .0194 * k, -.044 - long * q, z]) for k, q, z in ((.80, -.34, -.002), (1, .24, -.002), (1.02, .64, -.0095), (.96, .94, -.0230))]
        fingers.append([(way[j], way[j + 1], *r) for j, r in enumerate(((.0100, .0108), (.0108, .0103), (.0103, .0084)))])
    bend = np.array([-s * .0440, -.034, -.011])
    fingers.append([((-s * .018, -.010, -.001), bend, .0150, .0112), (bend, (-s * .0530, -.058, -.024), .0112, .0084)])
    return palm, fingers


def hand_skin(p, bones):
    """How far each point is from the hand's skin: the bones flow into one another, the fingers do not grow together."""
    def cone(a, b, r0, r1, flat=1.):
        a, b, q = np.array(a, float), np.array(b, float), p * np.array([1, 1, flat])
        t = np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        return np.linalg.norm(q - a - t[:, None] * (b - a), axis=1) - r0 - (r1 - r0) * t

    def meet(a, b, soft):
        h = np.maximum(soft - np.abs(a - b), 0) / soft
        return np.minimum(a, b) - h * h * soft / 4
    palm, fingers = bones
    skin = functools.reduce(lambda skin, q: meet(skin, cone(*q), .016), palm[1:], cone(*palm[0]))
    rest = [functools.reduce(lambda skin, q: meet(skin, cone(*q), .003), f[1:], cone(*f[0])) for f in fingers]
    apart = rest[0]
    for f in rest[1:]:
        apart = meet(apart, f, .0012)
    return meet(skin, apart, .0060)


def build_hand(d, s, wrist, matrix):
    """Palm, four fingers and a thumb under one soft skin: rough lumps melted together, then every point drawn onto the skin."""
    lumps, bones = Part(), hand_bones(s)
    for a, b, r0, r1 in [*bones[0], *(c for f in bones[1] for c in f)]:
        a, b = np.array(a, float), np.array(b, float)
        out = unit(b - a) * r1 * .8

        def girth(t, r0=r0, r1=r1):                                             # closed at both ends, or the melted lump would have an inside
            return (r0 + (r1 - r0) * t) * power(1 - max(0, (t - .7) / .3) ** 2, .5) * power(min(1, t / .08), .5) * .97 + 1e-4
        lumps.lock(lambda t: a + (b + out - a) * t, girth, lambda t: girth(t) * (.78 if r1 > .020 else 1), np.ones(3), (0, 0, -5), 14, 16, mat='bisque')
    o = to_object(lumps, 'Hand', np.zeros(3))
    apply(o, 'REMESH', mode='VOXEL', voxel_size=.0021 * SIZE)
    me = o.data
    o['pivot'] = [float(q) for q in wrist]
    raw = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', raw)
    raw = raw.reshape(-1, 3).astype(float)
    p = np.stack([raw[:, 0], raw[:, 2], -raw[:, 1]], 1) / SIZE                  # Blender's axes to the doll's own
    for _ in range(14):
        far, e = hand_skin(p, bones), 2e-4
        slope = np.stack([hand_skin(p + e * np.eye(3)[k], bones) - hand_skin(p - e * np.eye(3)[k], bones) for k in range(3)], 1) / (2 * e)
        p -= slope / np.maximum((slope ** 2).sum(1), .2)[:, None] * np.clip(far, -.003, .003)[:, None] * .8
    p = p * 1.12
    p = p @ np.array(matrix)[:3, :3].T + np.array(matrix)[:3, 3] - np.array(wrist)
    me.vertices.foreach_set('co', (np.stack([p[:, 0], -p[:, 2], p[:, 1]], 1) * SIZE).astype(np.float32).ravel())
    me.update()
    apply(o, 'SMOOTH', factor=.5, iterations=2)
    apply(o, 'DECIMATE', ratio=.22)
    bpy.ops.object.shade_smooth()
    me = o.data
    raw = np.empty(len(me.vertices) * 3, np.float32)
    me.vertices.foreach_get('co', raw)
    raw = raw.reshape(-1, 3).astype(float) / SIZE
    down = ((np.stack([raw[:, 0], raw[:, 2], -raw[:, 1]], 1) + np.array(wrist) - np.array(matrix)[:3, 3]) @ np.array(matrix)[:3, :3])[:, 1]
    rosy = (.35 + .65 * glide(-.050, -.095, down) + .35 * np.exp(-((down + .052) / .009) ** 2))[:, None]          # a child's warm fingers and knuckles
    for a in [a.name for a in me.attributes if a.name == 'Dye']:
        me.attributes.remove(me.attributes[a])
    me.attributes.new('Dye', 'FLOAT_COLOR', 'POINT').data.foreach_set(
        'color', np.c_[rgb(d['skin']) * (1 + rosy * np.array([.02, -.16, -.20])), np.ones(len(rosy))].ravel().astype(np.float32))
    if not me.uv_layers:
        me.uv_layers.new(name='UVMap')
    if not me.materials:
        me.materials.append(MATERIALS['bisque'])
    return o


def build_arm(name, d, s, root):
    """Rotation zero is the relaxed pose: hanging a little out, the elbow a little bent, the hand beside the skirt, its thumb to the front."""
    boy = name == 'sami'
    dye, skin = rgb(d['shirt' if boy else 'dress']), rgb(d['skin'])
    word, shoulder = 'Left' if s > 0 else 'Right', (s * SHOULDER[0], SHOULDER[1], SHOULDER[2])
    hangs = turn(z=s * ARM_OUT, at=shoulder)
    bends = hangs @ turn(x=ELBOW[0], z=s * ELBOW[1], at=(0, -UPPER, 0))
    fore_long, stout = d.get('fore', FORE), 1.24 if boy else 1.06
    end = .034 if boy else d['sleeve']                                          # how far down the forearm the sleeve comes

    long, m1, m2 = UPPER + end, np.array(hangs), np.array(bends)

    def ruck(a, y):                                                             # the cloth rucks up in the crook of the arm, less over the rest
        return crumple(a, y, 2 + s, 1.) * (.0024 + .0032 * exp(-((y - UPPER) / .050) ** 2))

    def pleat(a, y):
        if boy:
            return 0
        return sin(a * 17 + 1.2 * sin(a * 3)) * ease(long - .055, long - .008, y) + .9 * sin(a * 11 + .9 * sin(a * 2 + s)) * ease(.050, -.010, y) * ease(-.050, -.030, y)      # gathered at the cuff and into the shoulder

    def local(a, y):
        """The sleeve as one piece, y down from the shoulder: round at the top, fullest under the elbow, drawn in at the cuff."""
        r = .0575 * power(sin(clamp((y + .050) / .065) * pi / 2), .55) + .0010
        r += (.0010 if boy else .0075) * ease(.02, UPPER + .02, y) - (0 if boy else .0290 * ease(long - .050, long, y) ** 1.4)
        r += ruck(a, y) * ease(-.04, .02, y) * (1 if boy else ease(long, long - .03, y)) + .0024 * pleat(a, y)
        deep = 1.26 + .22 * ease(UPPER, .02, y) if boy else 1.10 + .09 * ease(UPPER, .02, y)        # seen from the side a sleeve is broader than from the front
        return np.array([sin(a) * r, -y, cos(a) * r * deep + .006 * ease(UPPER, long, y), 1.])

    def sleeve(a, y, tuck=0.):                                                  # both halves lie on this one bent surface: at rest no seam shows
        p, k = local(a, y), ease(UPPER - .050, UPPER + .050, y)                 # `tuck`: a hidden end turns in, so that a bent elbow stays round
        p[[0, 2]] *= math.sqrt(max(0, 1 - (.86 * tuck) ** 2))
        q = ((m1 @ p) * (1 - k) + (m2 @ (p + np.array([0, UPPER, 0, 0]))) * k)[:3]
        if not boy:                                                             # her sleeve is set in high, level with the shoulder
            q[1] += .024 * ease(-.010, .046, q[1]) * (1 - .35 * ease(0, .050, s * q[0]))
        return q

    def lower(u, v):
        return local(u * TAU, UPPER + end * v)[:3] + np.array([0, UPPER, 0])

    def dark(a, y):
        return clamp(1 + 92 * min(0, ruck(a, y)) - .36 * max(0, -pleat(a, y)), .4, 1)
    top = Part().grid(*((36, 11) if GAME else (48, 15)), lambda u, v: sleeve(u * TAU, -.050 + (UPPER + .086) * v, clamp((-.050 + (UPPER + .086) * v - UPPER - .004) / .032)), 'linen', dye, (.34 / LINEN_TILE, .22 / LINEN_TILE), True,
                      lambda u, v: dark(u * TAU, -.050 + (UPPER + .086) * v))
    n = len(top.v)
    top.grid(*((12, 5) if GAME else (16, 6)), lambda u, v: np.array([sin(u * TAU) * sin(v * pi), cos(v * pi), cos(u * TAU) * sin(v * pi)]) * (.0535 if boy else .0590) - np.array([0, UPPER, 0]), 'linen', dye, (2, 1), True)
    top.move(hangs, n)
    arm = hang(join(word + 'Arm', [to_object(top, 'Sleeve', shoulder, 1)]), root)
    elbow = np.array(bends.translation)
    low = Part().grid(*((36 if boy else 56, 7) if GAME else (48 if boy else 68, 10)), lambda u, v: sleeve(u * TAU, UPPER - .036 + (end + .036) * v, clamp((UPPER - .004 - (UPPER - .036 + (end + .036) * v)) / .032)), 'linen', dye, (.36 / LINEN_TILE, (end + .028) / LINEN_TILE), True,
                      lambda u, v: dark(u * TAU, UPPER - .036 + (end + .036) * v))
    cuff = Part()

    def bare(u, v):                                                             # the forearm: round below the elbow, a soft crease at the wrist
        a, y = u * TAU, -(end - .016) - (fore_long + .006 - end + .016) * (1 - (1 - v) ** 1.7)
        r = (.0338 + .0050 * ease(-fore_long, -.030, y)) * (1 + (stout - 1) * ease(-fore_long, -fore_long * .6, y))
        r *= power(1 - (max(0, -y - fore_long + .020) / .0262) ** 2, .5)         # a round end inside the hand: a bent wrist shows no edge
        return np.array([sin(a) * r * 1.02, y, cos(a) * r + .006 + .003 * v])
    cuff.grid(24, 11, bare, 'bisque', skin, wrap=True)
    deep, wide, n = (-.056, .0505, len(cuff.f)) if boy else (-end + .0045, .0420, len(cuff.f))
    cuff.grid(24, 2, lambda u, v: np.array([sin(u * TAU) * (wide - (wide - .0240) * v), deep + .006 * v, cos(u * TAU) * (wide - (wide - .0240) * v) + .007]), 'linen', dye * .42, (.3, .03), True)      # no one looks up her sleeve into nothing
    p, q, w = (cuff.v[i] for i in cuff.f[n][:3])
    if np.cross(q - p, w - p)[1] > 0:
        cuff.f[n:], cuff.uv[n:] = [f[::-1] for f in cuff.f[n:]], [f[::-1] for f in cuff.uv[n:]]
    if boy:                                                                     # the linen turned up twice: a broad flat band with a thick edge
        edge = spline([(.0530, -.020), (.0585, -.0185), (.0600, -.030), (.0612, -.052), (.0614, -.072), (.0590, -.0765), (.0535, -.074), (.0490, -.058)])

        def turned(u, v):
            a, (r, y, *_) = u * TAU, edge(v)
            r += .0016 * sin(a * 3 + s) + crumple(a, y, 7 + s, .0012)
            return np.array([sin(a) * r, y + .0030 * sin(a + s), cos(a) * r * 1.27 + .005])
        cuff.grid(44, 14, turned, 'linen', dye * 1.03, (.40 / LINEN_TILE, .13 / LINEN_TILE), True)
    else:
        roll(cuff, lambda u: lower(u, .985) * np.array([1.05, 1, 1.05]), 36, .0034, dye, 2.0, True)
        lace(cuff, 44, lambda u, v: np.array([sin(u * TAU) * (.0420 + .0125 * v), -end + .002 - .034 * v + .0018 * sin(u * TAU * 11), cos(u * TAU) * (.0410 + .0120 * v) + .007]),
             11, rgb(d['trim']) * .90, 3, True)
    grip = bends @ turn(x=.12, y=s * HAND_TURN, at=(0, -fore_long, .010))
    hand = build_hand(d, s, np.array(grip.translation) if GAME else elbow, grip)
    sleeve = [to_object(low, 'Low', elbow, 1), to_object(cuff.move(bends), 'Cuff', elbow)]
    fore = hang(join(word + 'Forearm', sleeve if GAME else sleeve + [hand]), arm)
    FRAMES.update({word + 'Arm': hangs, word + 'Forearm': bends, word + 'Hand': grip})
    if GAME:
        hand.name = word + 'Hand'
        hang(hand, fore)


def build_leg(name, d, s, root):
    """A knitted sock, a worn leather shoe, and a bare leg or, for Sami, one leg of his dungarees; the pivot is the hip."""
    dye, hip, boy = rgb(d['shoe']), (s * LEG_X, .40, 0), name == 'sami'

    def foot(a, grow=0.):
        c, k, r = cos(a), sin(a), 1 + grow
        return math.copysign(abs(k) ** .88, k) * (.0560 + .0035 * c) * r, (.110 if c > 0 else .108) * c * r

    def upper(u, v):                                                            # from the sole over a round high toe to the edge of the opening
        a = u * TAU
        (x, z), toe, side = foot(a), max(0, cos(a)), .5 - .5 * cos(a)
        way, box = v * pi / 2, .72 - .10 * toe
        out, up = power(cos(way), box) * (1 + .075 * sin(v * pi)), power(sin(way), box)
        ox, oz = sin(a) * (.0470 if boy else .0500), cos(a) * (.0640 if boy else .0750) - (.034 if boy else .025)
        low, edge = .060 - .006 * side, (.090 - .004 * side) if boy else .060 + .030 * side ** 1.2
        return np.array([ox + (x - ox) * out, low * up + (edge - low) * v ** 2 - .062, oz + (z - oz) * out])

    def rub(u, v):
        v = 1 - v
        z = upper(u, v)[2]
        return (1 - .42 * exp(-v / .05)) * (.80 + 1.15 * exp(-((z - .090) / .030) ** 2 - ((v - .46) / .28) ** 2)) * (1 - .35 * exp(-(1 - v) / .05))
    shoe = Part().grid(36, 16, lambda u, v: upper(u, 1 - v), 'leather', dye, (4, 1), True, shade=rub)

    def sole(u, v):
        x, z = foot(u * TAU, .07)
        r = 1 - (v - .8) * 5 if v > .8 else 1
        return np.array([x * r, -.060 - (.0135 + .0035 * ease(-.030, -.040, z)) * min(1, v / .8), z * r])
    shoe.grid(32, 5, sole, 'leather', dye * .60, (4, .3), True)
    fine = Part()

    def welt(a, t):
        x, z = foot(a, .035)
        return np.array([x, -.0575 + t, z])
    fine.stitches(running(welt, -pi, pi, 46, .0012, rgb('b98f66')))

    skin = [upper(i / 72, j / 40) for i in range(72) for j in range(41)]
    flat = np.array(skin)[:, [0, 2]]

    def on_shoe(x, z, lift=0.):                                                 # the leather's own height under this place
        return np.array([x, skin[int(((flat - (x, z)) ** 2).sum(1).argmin())][1] + lift, z])

    def seam(a0, v0, a1, v1, bow, count):                                       # fine stitches that lie on the leather
        def way(t):
            a, v = a0 + (a1 - a0) * t, v0 + (v1 - v0) * t + bow * sin(t * pi)
            p, q, r_ = upper(a / TAU, v), upper(a / TAU + .004, v), upper(a / TAU, v + .01)
            out = unit(np.cross(r_ - p, q - p))
            return p + (out if out @ (p - np.array([0, -.03, p[2] * .6])) > 0 else -out) * .0007, out
        for q in range(count):
            (a, out), (b, _) = way(q / count), way((q + .6) / count)
            fine.stitches([(a, b, out if out @ (a - np.array([0, -.03, a[2] * .6])) > 0 else -out, .0010, rgb('a98362'))])

    def cord(points, r, colour):
        fine.lock(spline(points), lambda t: r, lambda t: r, colour, (0, -.2, 0), 10, 5, mat='leather')
    for k in (-1, 1):
        seam(k * 2.62, .12, k * 2.42, .96, .02, 11)                             # the heel piece
        seam(k * (.62 if boy else .40), .90, k * 1.62, .16, .16, 20)            # the vamp, curving down to the welt
    if not boy:
        fine.grid(18, 3, lambda u, v: np.array([-cos(u * pi) * .0585, -.020 + .0425 * power(sin(u * pi), .58) - (v - .5) * .014,
                                                .004 + .020 * sin(u * pi) + (v - .5) * .021]), 'leather', dye * .74, shade=lambda u, v: .72 if v in (0, 1) else 1)
        fine.grid(6, 5, lambda u, v: np.array([s * (.0600 + .0012 * sin(u * pi)), -.012 - .026 * u, .004 + .010 * u + (v - .5) * .0185 * power(1 - max(0, (u - .6) / .4) ** 2, .5)]),
                  'leather', dye * .80, shade=lambda u, v: .72 if v in (0, 1) else 1)   # the strap's end, through the buckle
        n = len(fine.f)
        for a, b in (((-.010, -.0125), (.010, -.0125)), ((.010, -.0125), (.010, .0125)), ((.010, .0125), (-.010, .0125)), ((-.010, .0125), (-.010, -.0125)), ((-.001, -.0125), (-.001, .004))):     # the buckle and its pin
            fine.stitches([(np.array([s * .0628, -.018 + a[0], .007 + a[1]]), np.array([s * .0628, -.018 + b[0], .007 + b[1]]), np.array([s * 1., .1, 0]), .0017, rgb(BRASS) * .8)])
        fine.grid(16, 6, lambda u, v: np.array([sin(u * TAU) * .0440 * sin(v * pi / 2), -.030 + .042 * cos(v * pi / 2), cos(u * TAU) * .064 * sin(v * pi / 2) - .002]),
                  'thread', rgb(SOCK) * .88, wrap=True, shade=lambda u, v: .84 + .16 * cos(u * TAU * 8))
        fine.face_out(n + 20, np.array([0, -.05, 0]))
    else:
        for i, z in enumerate((.050, .040)):
            cord([on_shoe(-.024, z - .004, .001), on_shoe(-.012, z, .003), on_shoe(.012, z, .003), on_shoe(.024, z - .004, .001)], .0022, dye * 1.7)
        for k in (-1, 1):
            cord([on_shoe(0, .026, .005), on_shoe(k * .018, .034, .013), on_shoe(k * .032, .044, .007), on_shoe(k * .017, .040, .005), on_shoe(0, .028, .005)], .0021, dye * 1.9)
            cord([on_shoe(0, .028, .005), on_shoe(k * .014, .050, .004), on_shoe(k * .028, .060, .002)], .0019, dye * 1.9)
            fine.stitches([(on_shoe(k * (.030 + .010 * i / 6), .066 - .0125 * i, .001), on_shoe(k * (.030 + .010 * (i + .6) / 6), .066 - .0125 * (i + .6), .001),
                            np.array([k * .5, .8, .2]), .0010, rgb('b98f66')) for i in range(6)])
    place = turn(y=s * .13, at=(s * LEG_X, .077, .030))
    shoe.move(place)
    fine.move(place)
    n, high = len(fine.v), .150 if boy else .160

    def sock(u, v):                                                             # a ribbed ankle sock, its edge turned over
        a, rib = u * TAU, .015 * cos(u * TAU * 33)
        r = (.0500 if not boy else .0480) + .0026 * exp(-((v - .16) / .15) ** 4) - .0030 * v - .0070 * ease(.70, 1, v) - .004 * exp(-v / .02) + .0013 * sin(v * 26 + sin(a * 2) * 1.6) * ease(.36, .55, v)   # a little slack at the ankle
        return np.array([sin(a) * r * (1 + rib * min(1, .25 + v * 5)), high - .092 * v, cos(a) * r * (1 + rib * min(1, .25 + v * 5)) * 1.10 - .010])
    fine.grid(66 if GAME else 132, 8 if GAME else 9, sock, 'thread', rgb(SOCK), wrap=True, shade=lambda u, v: (.80 + .20 * cos(u * TAU * 33)) * (1 - .22 * exp(-((v - .36) / .05) ** 2)))
    if not boy:                                                                 # a bare leg, rounder at the calf
        fine.grid(28, 9, lambda u, v: np.array([sin(u * TAU) * (.0505 + .0085 * sin(min(1, (1 - v) * 1.25) * pi * .62)), .385 - .245 * v,
                                                cos(u * TAU) * (.0560 + .0110 * sin(min(1, (1 - v) * 1.25) * pi * .62)) - .012 - .003 * sin(v * pi)]), 'bisque', rgb(d['skin']), wrap=True)
    fine.move(turn(at=(s * LEG_X, 0, 0)), n)
    word, knee = 'Left' if s > 0 else 'Right', (hip[0], KNEE, 0) if GAME else hip
    parts = [to_object(shoe, 'Shoe', knee, 1), to_object(fine, 'Fine', knee)]
    if GAME:                                                                    # sock and shoe swing from the knee, under skirt or breeches
        shin, parts = join(word + 'Shin', parts), []
    if boy:
        cloth = rgb(d['dress'])

        height = lambda v: .426 - .261 * v
        leg = Part().grid(64, 26, lambda u, v: leg_cloth(u * TAU, height(v), s, clamp((height(v) - .402) / .024)), 'linen', cloth, (.56 / LINEN_TILE, .27 / LINEN_TILE), True,
                          shade=lambda u, v: (1 + .62 * min(0, drape(u * TAU, height(v), s)) + .10 * max(0, drape(u * TAU, height(v), s))) * (.94 - .22 * ease(.40, .22, height(v))))
        side = lambda o, y: leg_cloth(s * pi / 2 + o / .09, y, s) + np.array([s * .0008, 0, 0])
        leg.grid(2, 16, lambda u, v: side((u - .5) * .0030 * s, .392 - .206 * v), 'linen', cloth * .50, (.01, 2))      # the side seam, in the leg's own linen: no second material
        edge = spline([(.0770, -.224), (.0838, -.2235), (.0858, -.236), (.0866, -.260), (.0850, -.277), (.0800, -.2815), (.0750, -.276), (.0720, -.250)])

        def turnup(u, v):
            a, (r, y, *_) = u * TAU, edge(v)
            r += .0012 * sin(a * 3 + s) + .0030 * exp(-((sin(a) - s) / .012) ** 2)      # the seam is thicker on the outer side
            return np.array([sin(a) * r, y, cos(a) * r * 1.05])
        leg.grid(48, 14, turnup, 'linen', cloth * 1.05, (.56 / LINEN_TILE, .13 / LINEN_TILE), True)
        parts.append(to_object(leg.move(turn(at=hip)), 'Breech', hip, 1))
    leg = hang(join(word + 'Leg', parts), root) if parts else empty(word + 'Leg', hip, root)
    if GAME:
        hang(shin, leg)


# ----------------------------------------------------------------------------------------------------- shade, export, order
def elbow_of(name):
    """Where the elbow is, seen from the pivot of an upper arm; a forearm turns about it."""
    word = name.replace('Forearm', '').replace('Arm', '')
    return np.zeros(3) if name.endswith('Forearm') else np.array(FRAMES[word + 'Forearm'].translation) - np.array(FRAMES[word + 'Arm'].translation)


def shade_the_folds():
    """Cycles measures how much sky each point sees; the answer is multiplied into the vertex colours, a little warm."""
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH' and not o.name.startswith('Eye') and not o.name.endswith(('Soft', 'Strands'))]
    fluff, shades = [o for o in bpy.context.scene.objects if o.name.endswith(('Soft', 'Strands'))], {}
    for o in fluff:
        o.hide_render = True
    s = bpy.context.scene
    s.world.light_settings.distance = .10
    s.cycles.samples = 24
    for o in meshes:
        o.data.color_attributes.new('AO', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = o.data.color_attributes['AO']
    select(meshes)
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    for o in meshes:
        me, n = o.data, len(o.data.vertices)
        ao, dye = np.empty(n * 4, np.float32), np.empty(n * 4, np.float32)
        me.attributes['AO'].data.foreach_get('color', ao)
        me.attributes['Dye'].data.foreach_get('color', dye)
        ao, dye = np.clip(ao.reshape(-1, 4)[:, :1], 0, 1), dye.reshape(-1, 4)
        if o.name == 'Head':
            near = round_the_eyes(in_face(me))[:, None]
            ao = ao * (1 - near) + np.maximum(ao, .93) * near
        if o.name.endswith(('Arm', 'Forearm')):                                 # what an elbow hides at rest comes to light when it bends
            at = np.empty(n * 3, np.float32)
            me.vertices.foreach_get('co', at)
            far = at.reshape(-1, 3) @ np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]]) / SIZE - elbow_of(o.name)
            near = np.exp(-(np.linalg.norm(far, axis=1) / .078) ** 6)[:, None]
            ao = ao * (1 - near) + np.maximum(ao, .82) * near
        if o.name.endswith('Leg') or o.name == 'Overalls':                      # the seat and the legs lie in each other: no shade where they cross
            at = np.empty(n * 3, np.float32)
            me.vertices.foreach_get('co', at)
            x, y = at.reshape(-1, 3)[:, 0] / SIZE + o['pivot'][0], at.reshape(-1, 3)[:, 2] / SIZE + o['pivot'][1]
            near = (np.exp(-((y - .386) / .036) ** 6) * glide(.030, .070, np.abs(x)))[:, None]
            ao = ao * (1 - near) + np.maximum(ao, .96) * near
        edges = np.empty(len(me.edges) * 2, np.int32)                           # evens out the grain of a quick bake
        me.edges.foreach_get('vertices', edges)
        a, b = edges.reshape(-1, 2).T
        for _ in range(2):
            total, count = ao.copy(), np.ones((n, 1), np.float32)
            for p, q in ((a, b), (b, a)):
                np.add.at(total, p, ao[q])
                np.add.at(count, p, 1)
            ao = total / count
        soft = .84 if o.name.endswith('Forearm') else .62 if o.name.endswith('Hand') else .90 if o.name == 'Head' else .72 if o.name == 'Hair' and 'Glasses' in bpy.data.objects else .48 if o.name in ('Hair', 'PlaitL', 'PlaitR') else .25
        k = np.clip(soft + (1.2 - soft) * ao, 0, 1)                             # points under the lids would stain her skin
        shades[o.name] = k ** np.array([.62, 1.0, 1.12] if o.name == 'Head' else [.80, 1.0, 1.10])
        dye[:, :3] = np.clip(dye[:, :3] * shades[o.name], 0, 1)
        dye[:, 3] = 1
        for old in ('AO', 'Dye'):
            me.attributes.remove(me.attributes[old])
        me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', dye.ravel())
        me.color_attributes.active_color = me.color_attributes['Color']
        me.color_attributes.render_color_index = 0
    for o in fluff:                                                             # loose hairs take shade and light from the wool under them
        o.hide_render = False
        wool, me = o.parent.data, o.data
        tree = KDTree(len(wool.vertices))
        for i, v in enumerate(wool.vertices):
            tree.insert(v.co, i)
        tree.balance()
        near = [tree.find(v.co)[1] for v in me.vertices]
        dye = np.empty(len(near) * 4, np.float32)
        me.attributes['Dye'].data.foreach_get('color', dye)
        dye = dye.reshape(-1, 4)
        shade, facing = shades[o.parent.name][near], [wool.vertices[i].normal for i in near]
        if o.name == 'HairSoft':                                                # the halo is the outside of the hair: never the dark under the hairline
            slot = me.materials.find('halo')
            for i in {i for p in me.polygons if p.material_index == slot for i in p.vertices}:
                shade[i] = np.maximum(shade[i], .85)
                facing[i] = (me.vertices[i].co - Vector(blender(MIDDLE))).normalized()
        dye[:, :3], dye[:, 3] = np.clip(dye[:, :3] * shade, 0, 1), 1
        me.attributes.remove(me.attributes['Dye'])
        me.color_attributes.new('Color', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', dye.ravel())
        me.color_attributes.active_color = me.color_attributes['Color']
        me.color_attributes.render_color_index = 0
        me.normals_split_custom_set_from_vertices(rows(NORMALS[o.name]) if o.name in NORMALS else facing)
        if o.name in NORMALS:                                                   # plain threads carry no picture
            me.uv_layers.remove(me.uv_layers[0])


def stuffs(bakery, d):
    """Bakes the stuffs once and makes the finished materials."""
    bakery.tile('linen', weave, .0010, LINEN_TILE)
    wool_pictures(bakery)
    loose_pictures(bakery)
    bakery.tile('leather', hide, .0010, .10, 256)
    bakery.lace()
    fade = np.ones((64, 8, 4), np.float32)
    fade[..., 3] = .85 * (1 - np.linspace(0, 1, 64)[:, None]) ** .7
    i = bakery.images
    MATERIALS.clear()
    MATERIALS.update(
        face=finished('face', .44, i['linen'], i['linen-relief']), bisque=finished('bisque', .58), strand=finished('strand', .60),
        linen=finished('linen', .96, i['linen'], i['linen-relief'], 1.),
        wool=finished('wool', .74, i['wool'], i['wool-relief'], .7, sheen=np.clip(rgb(d['hair']) * .45, 0, 1)),
        lock=finished('lock', .74, i['lock'], i['lock-relief'], 1., alpha='cut', sheen=np.clip(rgb(d['hair']) * .45, 0, 1)),
        wisp=finished('wisp', .85, i['wisp'], alpha='soft'), down=finished('down', .95, i['down'], alpha='soft'), halo=finished('halo', 1, i['halo'], alpha='soft'),
        flyaway=finished('flyaway', 1, bakery.picture('flyaway', fade), alpha='soft'),
        lace=finished('lace', .95, i['lace'], alpha='cut'), thread=finished('thread', .72),
        leather=finished('leather', .58, i['leather'], i['leather-relief'], .8), brass=finished('brass', .36, metal=1), **{n: finished(n, .34, bakery.picture(n, eye_picture(s, d['eye'][1]))) for s, n in ((1, 'EyeL'), (-1, 'EyeR'))})
    for n in ('wool', 'strand', 'wisp', 'down', 'halo'):                         # wool has no gloss of its own
        next(q for q in MATERIALS[n].node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = .16
    t = MATERIALS['face'].node_tree
    for n in [n for n in t.nodes if n.type == 'TEX_IMAGE']:                     # these get the painted face once it is baked
        n.name = 'Face' if n.image == i['linen'] else 'Relief'
    MATERIALS['ear'] = MATERIALS['face'].copy()                                 # the same skin and paint, but the ears never shine
    MATERIALS['ear'].name = 'ear'
    b = next(n for n in MATERIALS['ear'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = .85, .05
    MATERIALS['shade'] = finished('shade', 1)
    next(n for n in MATERIALS['shade'].node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = 0
    for name in ('EyeL', 'EyeR'):                                               # a bead needs no vertex colour
        eye = MATERIALS[name].node_tree
        b, pic = (next(n for n in eye.nodes if n.type == k) for k in ('BSDF_PRINCIPLED', 'TEX_IMAGE'))
        eye.links.new(pic.outputs['Color'], b.inputs['Base Color'])
        b.inputs['Specular IOR Level'].default_value = .12                      # its window light is painted; the room adds a little life


def raise_face(d, head):
    """On the sheets the face sits higher under the hair: everything up to the brows goes up by `lift`, the crown keeps its place."""
    LIFTED[0], brow = d['lift'], HEAD_AT[1] + .02
    crown = max(q for o in head.children if o.name == 'Hair' for q in np.percentile([v.co.z / SIZE for v in o.data.vertices], [99])) + HEAD_AT[1]
    everything = [head, *head.children_recursive]
    for o in everything:
        at = np.array(o['pivot'], float)
        if o is head or o.name.startswith('Hair'):
            for v in o.data.vertices:
                v.co.z += SIZE * d['lift'] * clamp((crown - (v.co.z / SIZE + at[1])) / (crown - brow), 0, 1)
        else:
            o['pivot'] = [at[0], at[1] + d['lift'], at[2]]
    for o in everything[1:]:
        o.location = blender(np.array(o['pivot'], float) - np.array(o.parent['pivot'], float))


def build(name, out):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    del_keys.clear()
    folder, d = tempfile.mkdtemp(prefix='dolls-'), DOLLS[name]
    EYE[1] = -.0570 + d.get('high', 0)
    CROSS[0] = d is DOLLS['noor']
    LIDS[:] = lid_table(d['eye'][0])                                            # her own opening, for form, paint and glass alike
    try:
        bakery = Bakery(folder)
        stuffs(bakery, d)
        cut(name)
        root = empty(name.title(), (0, 0, 0))
        torso = build_torso(name, d, root)
        (build_overalls if name == 'sami' else build_dress)(d, torso)
        head, surface = build_head(d, bakery, root)
        build_hair(name, d, head)
        if name == 'sami':
            build_glasses(surface, head)
        raise_face(d, head)
        for s in (1, -1):
            build_arm(name, d, s, root)
            build_leg(name, d, s, root)
        shade_the_folds()
        if GAME:
            write_game(name, d, out, bakery)
            return
        for o in del_keys:
            if 'pivot' in o:
                del o['pivot']
        path = os.path.join(out, name + '.glb')
        bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_animations=False,
                                  export_vertex_color='ACTIVE', export_image_format='AUTO', export_image_quality=88)
        tris = sum(len(p.vertices) - 2 for o in bpy.context.scene.objects if o.type == 'MESH' for p in o.data.polygons)
        print(f'DOLL {name}: {tris:,} triangles, {os.path.getsize(path) / 1e6:.2f} MB, {path}')
    finally:
        shutil.rmtree(folder, ignore_errors=True)


# ------------------------------------------------------------------------------------------------------- for the game itself
THIN = dict(Head=.22, Hair=.31, PlaitL=.55, PlaitR=.55, Glasses=.6, Torso=.25, Dress=.23, Overalls=.20, Arm=.19, Forearm=.21, Hand=.17, Shin=.22, Leg=.10)
SHARED = {'linen': 512, 'linen-relief': 512, 'wool': 512, 'wool-relief': 512, 'leather': 256, 'leather-relief': 256, 'lace': 256,
          'down': 256, 'halo': 256, 'flyaway': 64, 'EyeL': 256, 'EyeR': 256}


def thinned(o, share):
    """Fewer triangles, but the normals of the full mesh: light still sees every fold, only the outline is simpler."""
    me = o.data
    full, points = np.empty(len(me.corner_normals) * 3, np.float32), [v.co.copy() for v in me.vertices]
    me.corner_normals.foreach_get('vector', full)
    faces, start = [tuple(p.vertices) for p in me.polygons], [p.loop_start for p in me.polygons]
    full, tree = full.reshape(-1, 3), BVHTree.FromPolygons(points, faces)
    if o.name == 'Head':                                                        # eyes, nose and mouth keep their points
        at, group = in_face(me), o.vertex_groups.new(name='Keep')
        a, y, z = np.abs(at[:, 0]), at[:, 1], at[:, 2]
        near = np.maximum.reduce([np.exp(-((a - EYE[0]) / .046) ** 4 - ((y - EYE[1]) / .040) ** 4), np.exp(-(a / .040) ** 4 - ((y + .140) / .040) ** 4),
                                  .5 * np.exp(-((a - .080) / .050) ** 4 - ((y - .001) / .022) ** 4)]) * (z > .03)
        for i, k in enumerate(near):
            group.add([i], float((.22 if a[i] > .135 and abs(y[i] + .088) < .06 and z[i] > -.09 else .62) * (1 - .90 * k)), 'REPLACE')
        apply(o, 'DECIMATE', ratio=share, vertex_group='Keep', vertex_group_factor=1.)
    elif o.name in ('Dress', 'Torso', 'Overalls'):                              # raised stitches keep more of their points than the cloth
        group, sewn = o.vertex_groups.new(name='Keep'), [i for p in me.polygons if me.materials[p.material_index].name.startswith('thread') for i in p.vertices]
        group.add(range(len(me.vertices)), 1., 'REPLACE')
        group.add(sewn, .6, 'REPLACE')
        apply(o, 'DECIMATE', ratio=share, vertex_group='Keep', vertex_group_factor=.01)
    else:
        apply(o, 'DECIMATE', ratio=share)
    me = o.data
    normals = np.empty((len(me.loops), 3), np.float32)
    for p in me.polygons:
        own = p.normal
        for k in p.loop_indices:
            co = me.vertices[me.loops[k].vertex_index].co
            _, _, face, _ = tree.find_nearest(co.lerp(p.center, .06))
            corners = [points[i] for i in faces[face]]
            w = np.array([1 / (1e-7 + (co - q).length) ** 2 for q in corners])
            n = Vector((w[:, None] * full[start[face]:start[face] + len(corners)]).sum(0) / w.sum())
            normals[k] = n.normalized() if n.dot(own) > .05 else own
    corner = np.empty(len(me.loops), np.int32)                                  # one normal a point, except at true edges
    me.loops.foreach_get('vertex_index', corner)
    even = np.zeros((len(me.vertices), 3))
    np.add.at(even, corner, normals)
    even = rows(even)[corner]
    return np.where((even * normals).sum(1, keepdims=True) > .72, even, normals)


def takes_shape(local):
    """Three shapes the face can take, as steps from rest, in the face's own units: a lid that closes over the glass, lips and
    cheeks that rise, brows whose inner ends lift. The paint lies on the skin and goes with it."""
    x, y, z = local.T
    a, side, front = np.abs(x), np.where(x < 0, -1, 1), z > .05
    blink, smile, brow = np.zeros_like(local), np.zeros_like(local), np.zeros_like(local)
    ways = np.radians(np.arange(361))
    ox, oy = np.cos(ways) * LIDS, np.sin(ways) * LIDS
    top, low = oy >= np.interp(ox, [ox.min(), ox.max()], [oy[ox.argmin()], oy[ox.argmax()]]), None
    low, order = ~top, np.argsort(ox)
    up = np.array([(ox[i], oy[i]) for i in order if top[i]])
    down = np.array([(ox[i], oy[i]) for i in order if low[i]])
    u, w = a - EYE[0], y - EYE[1]
    high, floor = np.interp(u, *up.T), np.interp(u, *down.T)
    gap = np.clip(high - floor, 0, None) * ((u > ox.min()) & (u < ox.max()))
    ring = 1 + (np.hypot(u, w) - lid_edge(u, w)) / .0243
    lid = np.clip((w - high) / .032, 0, 1)                                      # 0 on the edge of the lid, 1 where it no longer moves
    k = np.where((w > (high + floor) / 2) & front & (ring > .5), (1 - lid) ** 1.6, 0)
    blink[:, 1] = -gap * .93 * k
    to = w + blink[:, 1]
    for s, (fit, at) in GLASS.items():
        dome = at + BEAD[2] * np.sqrt(np.clip(1 - (u / BEAD[0]) ** 2 - (to / BEAD[1]) ** 2, 0, 1))
        dome = dome + np.stack([np.ones_like(u), u * s, to, u * u - to * to, u * s * to], -1) @ fit - fit[0]
        over = np.maximum(dome + .0022 - .0012 * np.clip(1 - ring, 0, 1), z) - z
        blink[:, 2] += np.where(side == s, over * glide(0, .35, k) * (gap > 0), 0)
    m = y - LIPS
    corner = glide(.004, .036, a) * np.exp(-(np.clip(a - .036, 0, None) / .020) ** 2) * np.exp(-(m / .021) ** 2) * front
    cheek = np.exp(-((a - .088) / .034) ** 2 - ((y + .118) / .030) ** 2) * front
    smile[:, 1], smile[:, 0], smile[:, 2] = corner * .0078 + cheek * .0035, side * corner * .0030, cheek * .0025 - corner * .0010
    line = np.exp(-((y + .002) / .020) ** 2) * front
    brow[:, 1] = line * (.0075 * np.exp(-((a - .050) / .022) ** 2) - .0030 * np.exp(-((a - .112) / .022) ** 2))
    return dict(blink=blink, smile=smile, brow=brow)


def packed(a, kind):
    return base64.b64encode(np.ascontiguousarray(a, kind).tobytes()).decode()


def seen_only(nodes, parts):
    """Leaves out what can never show: the scalp under the wool, the inside of a bun or a plait. A triangle goes when every way out from it is
    blocked, and only things that never move against each other may block it."""
    i = np.arange(96) + .5
    high, turn_ = 1 - 2 * i / 96, i * pi * (1 + 5 ** .5)
    ways = np.stack([np.sqrt(1 - high ** 2) * np.cos(turn_), high, np.sqrt(1 - high ** 2) * np.sin(turn_)], 1)
    for group in (('Head', 'Hair', 'HairStrands'), ('PlaitL', 'PlaitLStrands'), ('PlaitR', 'PlaitRStrands')):
        mine = [p for p in parts if p['node'] in group and p['stuff'] in ('face', 'strand', 'wool')]
        raw = lambda p, k, kind: np.frombuffer(base64.b64decode(p[k]), kind)
        points = [raw(p, 'at', '<u2').reshape(-1, 3) / 65535 * p['size'] + p['low'] + nodes[p['node']]['at'] for p in mine]
        faces, first = [raw(p, 'index', '<u2').reshape(-1, 3).astype(int) for p in mine], np.cumsum([0] + [len(q) for q in points])
        if not mine:
            continue
        tree = BVHTree.FromPolygons(np.concatenate(points).tolist(), np.concatenate([f + k for f, k in zip(faces, first)]).tolist())
        for p, at, f in zip(mine, points, faces):
            out = rows(raw(p, 'normal', 'i1').reshape(-1, 3)[f].sum(1).astype(float))
            shows = np.zeros(len(f), bool)
            for j, corners in enumerate(at[f]):
                flat = np.cross(corners[1] - corners[0], corners[2] - corners[0])
                size = np.linalg.norm(flat)
                flat = flat / size if size > 1e-12 else out[j]
                open_ways = ways[ways @ flat > .06]
                shows[j] = any(tree.ray_cast(Vector(q + flat * 2e-4), Vector(w))[0] is None
                               for q in (corners.mean(0), *(corners * .8 + corners.mean(0) * .2)) for w in open_ways)
            if p['stuff'] != 'strand':                                          # and the neighbours of what shows stay, so no edge opens
                spot = np.unique(np.round(at, 5), axis=0, return_inverse=True)[1].ravel()[f]
                shows |= np.isin(spot, spot[shows]).any(1)
            keep, index = np.unique(f[shows], return_inverse=True)
            order = keep[np.argsort(np.unique(index.ravel(), return_index=True)[1])]
            place = np.zeros(len(at), int)
            place[order] = np.arange(len(order))
            p['index'], p['count'] = packed(place[f[shows]].ravel(), '<u2'), len(order)
            for k, kind, wide in (('at', '<u2', 3), ('normal', 'i1', 3), ('dye', 'u1', 3), ('uv', '<u2', 2)):
                if k in p:
                    p[k] = packed(raw(p, k, kind).reshape(-1, wide)[order], kind)
            for shape in p.get('shapes', {}).values():
                shape['step'] = packed(raw(shape, 'step', 'i1').reshape(-1, 3)[order], 'i1')


def write_game(name, d, out, bakery):
    """One JSON a doll: her parts, each about its own pivot in house units, small whole numbers in base64."""
    back, nodes, parts = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))), {}, []
    for o in [o for o in bpy.context.scene.objects if 'pivot' in o]:
        nodes[o.name] = dict(at=[round(float(q), 5) for q in o['pivot']], parent=o.parent.name if o.parent else None)
    for o in [o for o in bpy.context.scene.objects if o.type == 'MESH' and 'pivot' in o]:
        kind, soft = o.name.replace('Left', '').replace('Right', ''), o.name.endswith(('Soft', 'Strands'))
        apply(o, 'TRIANGULATE')
        me = o.data
        if soft or kind not in THIN:
            normals = np.empty(len(me.loops) * 3, np.float32)
            me.corner_normals.foreach_get('vector', normals)
            normals = normals.reshape(-1, 3)
            lost = np.flatnonzero(np.linalg.norm(normals, axis=1) < .5)          # a sliver of hair with no way of its own takes its neighbour's
            for q in lost:
                normals[q] = normals[q - 1]
        else:
            normals = thinned(o, THIN[kind])
            me = o.data
        n, loops = len(me.vertices), len(me.loops)
        co, corner, uv, dye = np.empty(n * 3, np.float32), np.empty(loops, np.int32), np.zeros(loops * 2, np.float32), np.ones((n, 4), np.float32)
        me.vertices.foreach_get('co', co)
        me.loops.foreach_get('vertex_index', corner)
        if me.uv_layers:
            me.uv_layers[0].data.foreach_get('uv', uv)
        if 'Color' in me.attributes:
            flat = np.empty(n * 4, np.float32)
            me.attributes['Color'].data.foreach_get('color', flat)
            dye = flat.reshape(-1, 4)
        wool = np.append(rgb(d['hair']), 1)
        if 'Hair' in o.name or 'Plait' in o.name:                               # shade in the wool is brown, never black
            dye = np.maximum(dye, wool * .40)
        if o.name == 'Head':                                                    # below the parting the scalp has the wool's colour
            under = glide(.128, .140, in_face(me)[:, 1])[:, None]
            dye = dye * (1 - under) + wool * under
        co, uv, turned = co.reshape(-1, 3) / SIZE, uv.reshape(-1, 2), np.array(back)
        shapes = takes_shape(in_face(me)) if o.name == 'Head' else {}
        if o.name in FRAMES:                                                    # shaded where they rest, kept hanging straight: the game poses them
            turned = np.array(FRAMES[o.name].to_3x3()).T @ turned
        co, normals = co @ turned.T, normals @ turned.T
        tris = np.empty(len(me.polygons) * 3, np.int32)
        me.polygons.foreach_get('vertices', tris)
        slot = np.empty(len(me.polygons), np.int32)
        me.polygons.foreach_get('material_index', slot)
        if o.name == 'Head':                                                    # and is as dull as wool: bisque there would shine through the parting
            me.materials.append(bpy.data.materials['strand'])
            slot[(under[tris.reshape(-1, 3), 0] > .99).all(1)] = len(me.materials) - 1
        for m in sorted(set(slot.tolist())):
            mine = np.repeat(slot == m, 3)
            v, t, q = corner[mine], np.round(uv[mine] * 4096) / 4096, np.round(rows(normals[mine]) * 127).astype(int)
            t = t - np.floor(t.min(0))
            key = np.concatenate([v[:, None], np.round(t * 4096).astype(int), np.round(q / 6).astype(int)], 1)
            _, first, index = np.unique(key, axis=0, return_index=True, return_inverse=True)
            seen = np.full(len(first), -1)                                      # points in the order they are used: it packs far better
            order = index.ravel()[np.sort(np.unique(index.ravel(), return_index=True)[1])]
            seen[order] = np.arange(len(order))
            index, first = seen[index.ravel()], first[order]
            p, t, q, c = co[v[first]], t[first], q[first], dye[v[first], :3]
            low, wide = p.min(0), np.maximum(np.ptp(p, 0), 1e-6)
            tall = max(1., float(t.max()))
            part = dict(node=o.name, stuff=me.materials[m].name.split('.')[0], lift=d['lift'], count=len(p), low=[round(float(i), 6) for i in low],
                        size=[round(float(i), 6) for i in wide], tile=round(tall, 5), index=packed(index, '<u2'), at=packed(np.round((p - low) / wide * 65535), '<u2'),
                        normal=packed(q, 'i1'), dye=packed(np.round(np.clip(c, 0, 1) ** (1 / 2.2) * 255), 'u1'))
            assert len(p) < 65536, (o.name, len(p))
            if t.any():
                part['uv'] = packed(np.round(t / tall * 65535), '<u2')
            if part['stuff'] in ('face', 'ear', 'shade') and shapes:
                part['shapes'] = {}
                for shape, step in shapes.items():
                    step = step[v[first]] * HEAD
                    most = float(np.abs(step).max())
                    if most > 2e-4:
                        part['shapes'][shape] = dict(most=round(most, 6), step=packed(np.round(step / most * 127), 'i1'))
            parts.append(part)
    seen_only(nodes, parts)
    total = sum(len(base64.b64decode(p['index'])) // 6 for p in parts)
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, name + '.json')
    with open(path, 'w') as f:
        json.dump(dict(id=name, triangles=total, nodes=nodes, parts=parts), f, separators=(',', ':'))
    for key, size in [('face', 1024), *(SHARED.items() if name == 'lina' else ())]:
        image = bakery.images.get(key) or next((i for i in bpy.data.images if i.name == key), None)
        image = image.copy()
        image.scale(size, max(1, round(size * image.size[1] / image.size[0])))
        image.file_format = 'WEBP'
        image.save(filepath=os.path.join(out, (key + '-' + name if key == 'face' else key.lower()) + '.webp'), quality=88)
    print(f'GAME {name}: {total:,} triangles, {len(parts)} parts, {os.path.getsize(path) / 1e6:.2f} MB, {path}')


def preview(out):
    """preview_dolls.png: the three files as they were written, side by side, through an 85 mm portrait lens."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    for name, x in (('lina', -.56), ('noor', 0), ('sami', .54)):
        before = set(scene.objects)
        bpy.ops.import_scene.gltf(filepath=os.path.join(out, name + '.glb'))
        for o in set(scene.objects) - before:
            if o.parent is None:
                o.location.x += x

    def stand(o, at, look):
        o.location = at
        o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
        scene.collection.objects.link(o)
    lens = bpy.data.cameras.new('Portrait')
    lens.lens = 85
    scene.camera = bpy.data.objects.new('Portrait', lens)
    stand(scene.camera, (0, -4.25, 1.04), (0, 0, .87))
    for name, at, size, watts, colour in (('Key', (-1.5, -1.9, 2.1), 1.3, 104, (1, .89, .77)),          # large, soft, 45 degrees up
                                          ('Fill', (1.9, -2.2, 1.1), 1.8, 20, (.80, .88, 1)),
                                          ('Rim', (1.5, 1.5, 1.7), .9, 135, (1, .68, .40))):             # warm, soft, from behind on the right
        lamp = bpy.data.lights.new(name, 'AREA')
        lamp.size, lamp.energy, lamp.color = size, watts, colour
        stand(bpy.data.objects.new(name, lamp), at, (0, 0, .95))
    scene.world = bpy.data.worlds.new('Room')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.022, .016, .013, 1)
    scene.render.engine, scene.cycles.samples, scene.cycles.use_denoising = 'CYCLES', 40, True
    scene.cycles.transparent_max_bounces = 64                                   # many loose hairs lie over one another
    scene.render.resolution_x, scene.render.resolution_y = 1800, 1000
    scene.view_settings.view_transform = 'Khronos PBR Neutral'                  # colours as they are, not greyed as Blender's own film curve does
    scene.render.filepath = os.path.join(out, 'preview_dolls.png')
    bpy.ops.render.render(write_still=True)
    print('PREVIEW', scene.render.filepath)


def main():
    global GAME
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    p = argparse.ArgumentParser(description='Builds the three dolls as .glb files.')
    p.add_argument('--out', default=os.path.dirname(bpy.data.filepath) or os.path.expanduser('~'))
    p.add_argument('--doll', choices=[*DOLLS, 'all', 'preview'], default='all')
    p.add_argument('--game', action='store_true', help='writes the light dolls of the game instead of .glb files')
    a = p.parse_args(argv)
    out = os.path.abspath(a.out)
    os.makedirs(out, exist_ok=True)
    for name in DOLLS if a.doll == 'all' else [a.doll] if a.doll in DOLLS else []:
        GAME = name if a.game else None
        build(name, out)
    if a.doll in ('all', 'preview') and not a.game:
        preview(out)


if __name__ == '__main__':
    main()
