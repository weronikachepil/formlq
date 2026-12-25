import type { NmtTask } from "./types";
import realNumbers from "./real-numbers";
import percent from "./percent";
import expressions from "./expressions";
import logarithms from "./logarithms";
import trigExpressions from "./trig-expressions";
import linearQuadratic from "./linear-quadratic";
import rationalIrrational from "./rational-irrational";
import expLogEquations from "./exp-log-equations";
import trigEquations from "./trig-equations";
import parameters from "./parameters";
import progressions from "./progressions";
import functionGraphs from "./function-graphs";
import derivative from "./derivative";
import derivativeAnalysis from "./derivative-analysis";
import integral from "./integral";
import combinatorics from "./combinatorics";
import probability from "./probability";
import statistics from "./statistics";
import anglesLines from "./angles-lines";
import triangles from "./triangles";
import quadrilaterals from "./quadrilaterals";
import circle from "./circle";
import planeVectors from "./plane-vectors";
import spaceLines from "./space-lines";
import polyhedra from "./polyhedra";
import solidsOfRotation from "./solids-of-rotation";
import spaceVectors from "./space-vectors";

/** Built-in practice tasks by НМТ topic id. */
export const NMT_TASKS: Record<string, NmtTask[]> = {
  "real-numbers": realNumbers,
  "percent": percent,
  "expressions": expressions,
  "logarithms": logarithms,
  "trig-expressions": trigExpressions,
  "linear-quadratic": linearQuadratic,
  "rational-irrational": rationalIrrational,
  "exp-log-equations": expLogEquations,
  "trig-equations": trigEquations,
  "parameters": parameters,
  "progressions": progressions,
  "function-graphs": functionGraphs,
  "derivative": derivative,
  "derivative-analysis": derivativeAnalysis,
  "integral": integral,
  "combinatorics": combinatorics,
  "probability": probability,
  "statistics": statistics,
  "angles-lines": anglesLines,
  "triangles": triangles,
  "quadrilaterals": quadrilaterals,
  "circle": circle,
  "plane-vectors": planeVectors,
  "space-lines": spaceLines,
  "polyhedra": polyhedra,
  "solids-of-rotation": solidsOfRotation,
  "space-vectors": spaceVectors,
};
