/**
 * Figures for НМТ lessons and tasks, drawn as SVG by <Figure> (components/figures/Figure.tsx).
 * Data, not pictures: coordinates are mathematical (y up), so a figure is exact, scales to any
 * screen and follows the theme.
 *
 * Three kinds:
 * - "scene": geometry and graphs. Points, segments, polygons, circles, angle marks, vectors,
 *   function graphs on axes. With `space: true` points are [x, y, z] (z up) and are projected,
 *   which is how prisms, pyramids and solids of rotation are drawn.
 * - "bars" / "lines" / "pie": data charts, as in НМТ task №2.
 *
 * Text in labels is plain Unicode (A₁, √3, 60°, α) — no KaTeX inside a figure.
 */

export type Pt2 = [number, number];
export type Pt3 = [number, number, number];
/** A coordinate, or the name of a point declared in `points`. */
export type PtRef = Pt2 | Pt3 | string;

export type LabelPos = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Shared stroke options. `accent` draws in the highlight colour (what the task is about). */
interface Stroke {
  dash?: boolean;
  accent?: boolean;
  /** Thicker line, e.g. the answer segment. */
  bold?: boolean;
}

export type SceneItem =
  /** Segment AB. `ticks` = equal-length marks (1–3); `label` is written next to its middle (e.g. "5", "a"). */
  | ({ t: "seg"; a: PtRef; b: PtRef; label?: string; labelPos?: LabelPos; ticks?: 1 | 2 | 3 } & Stroke)
  /** Whole line through two points, extended across the view. */
  | ({ t: "line"; a: PtRef; b: PtRef; label?: string } & Stroke)
  /** Ray from `a` through `b`, extended to the view edge. */
  | ({ t: "ray"; a: PtRef; b: PtRef } & Stroke)
  /** Closed polygon; `fill` tints it. */
  | ({ t: "poly"; pts: PtRef[]; fill?: boolean } & Stroke)
  /** Open broken line (also for graphs given by points). */
  | ({ t: "path"; pts: PtRef[] } & Stroke)
  /** Circle in the plane (2D scenes only); `fill` makes it a disc. */
  | ({ t: "circle"; c: PtRef; r: number; fill?: boolean } & Stroke)
  /** Arc of a circle from angle `from` to `to` (degrees, counter-clockwise, 2D). `fill` draws a sector. */
  | ({ t: "arc"; c: PtRef; r: number; from: number; to: number; fill?: boolean } & Stroke)
  /**
   * 3D: a horizontal circle (base of a cylinder/cone, section of a ball) with centre `c` and
   * radius `r`, projected exactly; `hiddenBack` dashes its far half.
   */
  | ({ t: "ring"; c: PtRef; r: number; hiddenBack?: boolean; fill?: boolean } & Stroke)
  /** 3D: outline of a ball/sphere — a circle on screen — with centre `c` and radius `r`. */
  | ({ t: "sphere"; c: PtRef; r: number } & Stroke)
  /**
   * 3D solids of rotation with a vertical axis, drawn complete: bases, silhouette lines and
   * hidden parts dashed. `c` = centre of the lower base, `h` = height. Add the axis, radii etc.
   * yourself as segments. `half` on a ball draws a hemisphere (upper half).
   */
  | ({ t: "cylinder"; c: PtRef; r: number; h: number } & Stroke)
  | ({ t: "cone"; c: PtRef; r: number; h: number } & Stroke)
  | ({ t: "ball"; c: PtRef; r: number; half?: boolean } & Stroke)
  /** Angle mark at vertex `at` between rays to `from` and `to` (the smaller angle). */
  | { t: "angle"; at: PtRef; from: PtRef; to: PtRef; label?: string; right?: boolean; arcs?: 1 | 2; accent?: boolean }
  /** Arrow from a to b (vectors). */
  | ({ t: "vec"; a: PtRef; b: PtRef; label?: string } & Stroke)
  /** A visible dot (points on a graph, centres). `hollow` = excluded point. */
  | { t: "dot"; at: PtRef; label?: string; labelPos?: LabelPos; hollow?: boolean; accent?: boolean }
  /** Free text at a point. */
  | { t: "text"; at: PtRef; text: string; pos?: LabelPos; accent?: boolean }
  /** Graph of y = f(x) on the axes, for x in [from, to] (default: the whole axis range). */
  | ({ t: "fn"; f: (x: number) => number; from?: number; to?: number; label?: string; labelAt?: number } & Stroke)
  /** Shaded region between y = f(x) and y = g(x) (default g = 0) for x in [from, to]. */
  | { t: "area"; f: (x: number) => number; g?: (x: number) => number; from: number; to: number };

export interface Axes {
  /** Axis ranges; the view is fitted to them. */
  x: [number, number];
  y: [number, number];
  /** Tick step (default 1); 0 = no ticks. */
  step?: number;
  /** Show numbers at ticks (default true). */
  numbers?: boolean;
  /** Light grid at ticks (squared paper). */
  grid?: boolean;
  /** Axis names, default ["x", "y"]. */
  names?: [string, string];
}

export interface SceneFigure {
  kind: "scene";
  /** Named points. In 3D scenes they're [x, y, z]. A name starting with "_" gets no label. */
  points?: Record<string, Pt2 | Pt3>;
  /** Where to put a point's label; by default it's pushed away from the figure's centre. */
  labelPos?: Record<string, LabelPos>;
  /** Coordinate axes (graphs, coordinate geometry). */
  axes?: Axes;
  /** 3D scene: points are [x, y, z], z is up. */
  space?: boolean;
  /**
   * 3D projection: "cabinet" (default, textbook style: front face true shape, depth at 45°
   * halved — best for prisms, cubes, pyramids) or "ortho" (rotated view — use it for anything
   * with circles: cylinders, cones, balls, and for coordinate space). Points on a base circle
   * at its visible left/right edge: `ringPoint` from lib/figures/geom.
   */
  projection?: "cabinet" | "ortho";
  /** 3D: draw x, y, z axes from the origin with this length. */
  axes3?: number;
  /** Fixed view [xmin, ymin, xmax, ymax] in (projected) figure coordinates; default: fit to content. */
  view?: [number, number, number, number];
  items: SceneItem[];
  /** Height on screen in px (default 220). */
  height?: number;
}

export interface BarsFigure {
  kind: "bars";
  categories: string[];
  /** One or more series; several are drawn side by side with a legend. */
  series: { name?: string; values: number[] }[];
  yMin?: number;
  yMax?: number;
  yStep?: number;
  yLabel?: string;
  xLabel?: string;
  /** Write each value above its bar. */
  values?: boolean;
  /** Horizontal bars. */
  horizontal?: boolean;
  height?: number;
}

export interface LinesFigure {
  kind: "lines";
  categories: string[];
  series: { name?: string; values: number[] }[];
  yMin?: number;
  yMax?: number;
  yStep?: number;
  yLabel?: string;
  xLabel?: string;
  values?: boolean;
  height?: number;
}

export interface PieFigure {
  kind: "pie";
  parts: { label: string; value: number }[];
  /** Write each part as a percentage of the whole. */
  percent?: boolean;
  height?: number;
}

export type Figure = SceneFigure | BarsFigure | LinesFigure | PieFigure;
