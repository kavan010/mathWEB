"use client";

import { ComponentType } from "react";
import { Lazy } from "../Lazy";
import {
  PolyDivisionSim, RemainderSim, FactorSim, CubesSim, PolyZerosSim, LinIneqSim, SignChartSim,
  LogDefSim, LogLawsSim, ExpEqSim, LogEqSim, ExpModelSim,
} from "./af1";
import {
  EndBehaviourSim, EvenOddSim, RootOrderSim, IneqGraphSim, TransformSim,
  RecipLinearSim, RecipQuadSim, RationalLinearSim, RationalSpecialSim, RatEqSim, RatIneqSim, RatModelSim,
  RadianSim, UnitCircleSim, SinCosSim, ReciprocalTrigSim, TanCotSim, TrigTransformSim, SinusoidEqSim, FerrisSim,
  CompoundSim, DoubleAngleSim, IdentitySim, TrigEqSim, TrigQuadSim,
  CombineSim, ComposeSim, GuessImproveSim, RateSim, GraphModelSim,
} from "./af2";
import {
  RationalizeSim, NormalDiffSim, QuotientRuleSim, ChainRuleSim, CostSim, ExpOptSim, RelatedRates2Sim,
  VectorPropsSim, Vector3DOpsSim, PlaneVecSim, SystemSim,
} from "./cv";
import { LimitSim, LimitTableSim, ContinuitySim, SecantSim } from "./limits";
import { DerivTraceSim, PowerRuleSim, ProductRuleSim } from "./derivs";
import { MotionSim, IncDecSim, ConcavitySim, AsymptoteSim, SketchSim } from "./curves";
import { ExtremeSim, DistanceSim } from "./apps";
import { ExpSim, BaseSim, TrigSim, LnSim, ImplicitSim } from "./exptrig";
import { VectorIntroSim, VectorAddSim, ScalarSim, ComponentsSim, Vector3DSim, ForcesSim, RiverSim, DotSim, ProjectionSim, CrossSim, WorkSim } from "./vectors";
import { Box3DSim, ConeSim, Span3DSim, ParallelepipedSim } from "./three";
import { LineParamSim, CartesianLineSim, Line3DSim, SpanSim, PlaneSim, LinePlaneSim, TwoPlanesSim, ThreePlanesSim } from "./lines3d";

const SIMS: Record<string, ComponentType> = {
  // Advanced Functions
  polyDivision: PolyDivisionSim, remainder: RemainderSim, factor: FactorSim, cubes: CubesSim,
  polyZeros: PolyZerosSim, linIneq: LinIneqSim, signChart: SignChartSim,
  logDef: LogDefSim, logLaws: LogLawsSim, expEq: ExpEqSim, logEq: LogEqSim, expModel: ExpModelSim,
  endBehaviour: EndBehaviourSim, evenOdd: EvenOddSim, rootOrder: RootOrderSim, ineqGraph: IneqGraphSim,
  transformPoly: () => <TransformSim kind="poly" />, transformLog: () => <TransformSim kind="log" />,
  recipLinear: RecipLinearSim, recipQuad: RecipQuadSim, rationalLinear: RationalLinearSim, rationalSpecial: RationalSpecialSim,
  ratEq: RatEqSim, ratIneq: RatIneqSim, ratModel: RatModelSim,
  radian: RadianSim, unitCircle: UnitCircleSim, sinCos: SinCosSim, reciprocalTrig: ReciprocalTrigSim, tanCot: TanCotSim,
  trigTransform: TrigTransformSim, sinusoidEq: SinusoidEqSim, ferris: FerrisSim,
  compound: CompoundSim, doubleAngle: DoubleAngleSim,
  identity: () => <IdentitySim level="simple" />, identity2: () => <IdentitySim level="complex" />,
  trigEq: TrigEqSim, trigQuad: TrigQuadSim,
  combineSum: () => <CombineSim ops={["+", "−"]} />, combineProd: () => <CombineSim ops={["×"]} />, combineQuot: () => <CombineSim ops={["÷"]} />,
  compose: ComposeSim, guessImprove: GuessImproveSim,
  rocPoly: () => <RateSim kind="poly" />, rocExp: () => <RateSim kind="exp" />, rocRational: () => <RateSim kind="rational" />,
  rocTrig: () => <RateSim kind="trig" />, rocProblem: () => <RateSim kind="problem" />, graphModel: GraphModelSim,

  // Calculus & Vectors
  limit: LimitSim, rationalize: RationalizeSim, limitTable: LimitTableSim, continuity: ContinuitySim,
  secant: () => <SecantSim mode="tangent" />, rates: () => <SecantSim mode="rate" />,
  derivTrace: DerivTraceSim, normalDiff: NormalDiffSim, powerRule: PowerRuleSim, productRule: ProductRuleSim,
  quotientRule: QuotientRuleSim, chainRule: () => <ChainRuleSim />, chainRule2: () => <ChainRuleSim all />,
  motion: MotionSim, incDecFp: () => <IncDecSim given="fprime" />, incDec: () => <IncDecSim given="f" />,
  concavity: ConcavitySim, asymptote: AsymptoteSim,
  sketchPoly: () => <SketchSim preset="poly" />, sketchRational: () => <SketchSim preset="rational" />,
  extreme: ExtremeSim, box: Box3DSim, distance: DistanceSim, cost: CostSim,
  implicit: ImplicitSim, cone: ConeSim, relatedRates2: RelatedRates2Sim,
  exp: ExpSim, base: BaseSim, expOpt: ExpOptSim,
  trigSinCos: () => <TrigSim start="sin" options={["sin", "cos"]} />, tan: () => <TrigSim start="tan" options={["tan"]} />, ln: LnSim,
  vectorIntro: VectorIntroSim, vectorAdd: VectorAddSim, scalar: ScalarSim, vectorProps: VectorPropsSim,
  vector3d: Vector3DSim, components: ComponentsSim, vector3dOps: Vector3DOpsSim,
  forces: ForcesSim, river: RiverSim, dotGeo: () => <DotSim mode="geo" />, dotAlg: () => <DotSim mode="alg" />,
  projection: ProjectionSim, cross: CrossSim, work: WorkSim, parallelepiped: ParallelepipedSim,
  lineParam: LineParamSim, cartesianLine: CartesianLineSim, line3d: Line3DSim, span: SpanSim, span3d: Span3DSim,
  planeVec: PlaneVecSim, plane: PlaneSim,
  linePlane: LinePlaneSim, system: SystemSim, twoPlanes: TwoPlanesSim, threePlanes: ThreePlanesSim,
};

export function SimHost({ id }: { id: string }) {
  const S = SIMS[id];
  return S ? <Lazy><S /></Lazy> : null;
}

export const simIds = Object.keys(SIMS);
