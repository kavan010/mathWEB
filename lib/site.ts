/** Content carried over from Mr. Strzelczyk's original site: memes, documents, learning goals and videos. */

export type Video = { id: string; title: string; by: string };
export type Meme = { src: string; alt: string; href: string; label: string };

export const QUOTE = "If people do not believe that mathematics is simple, it is only because they do not realize how complicated life is.";

const v = (id: string, title: string, by: string): Video => ({ id, title, by });

/* ---------- course pages ---------- */

export const courseMeta: Record<string, { tagline: string; memes: Meme[] }> = {
  mcv4u: {
    tagline: "The science of change",
    memes: [
      { src: "/memes/koala-homework.jpg", alt: "Koala: We had homework?!", href: "/docs/mcv4u-outline.pdf", label: "Course outline (PDF)" },
      { src: "/memes/fry-outline.jpg", alt: "Fry: Where'd I put my course outline?", href: "/docs/mcv4u-day-one.doc", label: "Day one handout (DOC)" },
    ],
  },
  mhf4u: {
    tagline: "Advanced FUNctions",
    memes: [
      { src: "/memes/koala-homework.jpg", alt: "Koala: We had homework?!", href: "/docs/mhf4u-outline.pdf", label: "Course outline (PDF)" },
      { src: "/memes/fry-outline.jpg", alt: "Fry: Where'd I put my course outline?", href: "/docs/mhf4u-day-one.doc", label: "Day one handout (DOC)" },
    ],
  },
};

export const AP = {
  title: "AP Calculus!!!",
  tagline: "Only for the Elite!",
  memes: [
    { src: "/memes/grumpy-ap.jpg", alt: "Grumpy cat: I have AP homework too!", href: "/docs/ap-outline-2016.pdf", label: "AP outline 2016 (PDF)" },
    { src: "/memes/boromir-homework.jpg", alt: "Boromir: This is what you will get if you don't do this homework", href: "/docs/ap-unit-1.pdf", label: "AP Unit 1 (PDF)" },
  ] as Meme[],
};

/* ---------- learning goals (from the original unit pages) ---------- */

export const goals: Record<string, string[]> = {
  "mcv4u-1": [
    "Understand what a LIMIT is and when does it EXIST.",
    "Find the LIMIT (including ONE-SIDED LIMITS) using a GRAPH or an EQUATION.",
    "Use the STRATEGIES for finding a limit (e.g. rationalizing, factoring, one-sided limits, change of variable, etc.)",
    "Determine when a function is CONTINUOUS (and when it is NOT).",
    "Find the SLOPE OF A TANGENT/INSTANTANEOUS RATE OF CHANGE using LIMITS.",
  ],
  "mcv4u-2": [
    "Find the DERIVATIVE using FIRST PRINCIPLES (i.e. using a LIMIT).",
    "Find the DERIVATIVE using derivative rules (e.g. power, constant, constant multiple, product, quotient and chain rules).",
    "Determine the EQUATION of a TANGENT LINE and a NORMAL.",
  ],
  "mcv4u-3": [
    "Find HIGHER-ORDER DERIVATIVES (e.g. second derivative, velocity, acceleration, etc.).",
    "Find CRITICAL NUMBERS.",
    "Find LOCAL EXTREMA using the FIRST/SECOND DERIVATIVE TESTS.",
    "Find POINTS OF INFLECTION and determine intervals of CONCAVITY.",
    "Find ASYMPTOTES (horizontal, vertical and oblique/slant).",
    "Sketch graphs of polynomial and rational functions using the above skills.",
    "Sketch the graph of a derivative function, f'(x), given the graph of the original function, f(x).",
    "Sketch the graph of a function, f(x), given the graph of the derivative function, f'(x).",
  ],
  "mcv4u-4": [
    "Solve various OPTIMIZATION problems (e.g. maximize volume/area/revenue, minimize surface area/cost/distance).",
    "Use IMPLICIT DIFFERENTIATION.",
    "Solve various RELATED RATES problems (e.g. volume/flow, distance/speed and the dreaded shadow problems).",
  ],
  "mcv4u-5": [
    "Find the derivatives of exponential, trigonometric and logarithmic functions.",
    "Use LOGARITHMIC DIFFERENTIATION to find derivatives of more complicated functions.",
    "Solve OPTIMIZATION problems involving exponential functions.",
  ],
  "mcv4u-6": [
    "Draw vectors in 2 and 3 space.",
    "Add and subtract geometric AND algebraic vectors in 2 and 3 space.",
    "Multiply vectors and scalars.",
    "Find a vector between TWO points.",
    "Find the magnitude of an algebraic vector.",
    "Solve simple problems (such as the resultant vector using COSINE LAW and SINE LAW).",
  ],
  "mcv4u-7": [
    "Resolve vectors into their RECTANGULAR COMPONENTS.",
    "Find the resultant velocities and forces in various word problems (e.g. ramp, tension and plane problems).",
    "Find the dot product (algebraically and geometrically) and the cross product.",
    "Use properties of the dot product for various reasons (e.g. to find an angle between vectors or to determine if vectors are perpendicular).",
    "Use the dot or cross products to find work, torque and areas of parallelograms/triangles.",
  ],
  "mhf4u-1": [
    "Divide polynomial expressions using Long Division and Synthetic Division.",
    "Factor a polynomial function FULLY.",
    "Solve a polynomial equation.",
    "Solve linear inequalities and polynomial inequalities.",
    "Express your solutions using set and interval notations as well as using a number line.",
  ],
  "mhf4u-2": [
    "Convert Exponential form to Logarithmic form and vice versa.",
    "Evaluate logarithms (with and without a calculator).",
    "Use the laws of logarithms to simplify expressions (e.g. as a single logarithm).",
    "Solve exponential and logarithmic equations.",
  ],
  "mhf4u-3": [
    "Graph polynomial functions in FACTORED form.",
    "Graph CUBIC and QUARTIC functions.",
    "Graph logarithmic functions.",
    "Find the equations of polynomial functions (factored, cubic and quartic).",
  ],
  "mhf4u-4": [
    "Graph linear and quadratic reciprocal functions (as well as special cases).",
    "Determine the equation of a rational function given the graph.",
    "Solve rational equations and inequalities.",
    "Solve word problems involving rational equations.",
  ],
  "mhf4u-5": [
    "Graph trigonometric functions with SOME transformations (sine, cosine, tangent, cosecant, secant and cotangent).",
    "Graph trigonometric functions with ALL transformations (sine and cosine ONLY).",
    "Determine the equation of a sinusoidal function given the graph.",
    "Solve word problems involving sinusoidal functions.",
  ],
  "mhf4u-6": [
    "Use trigonometric formulas (compound angle and double angle) to simplify trigonometric expressions.",
    "Prove trigonometric identities using various known identities/formulas.",
    "Solve linear and quadratic trigonometric equations.",
  ],
};

/* ---------- videos, attached to outline lessons (headings from the original site) ---------- */

export type VideoGroup = { heading: string; videos: Video[] };

export const lessonVideos: Record<string, VideoGroup> = {
  // MCV4U
  "cv-one-sided-limits": { heading: "Intro to Limits (1.4)", videos: [v("poBobcFn1Co", "Introduction to Limits", "NancyPi")] },
  "cv-properties-of-limits": { heading: "Finding the Limit · Rationalizing & Absolute Value (1.5)", videos: [v("nJZm-zp639s", "How to Find Any Limit", "NancyPi"), v("v9fQ_QeCHpI", "How to Find Any Limit: Part 2", "NancyPi")] },
  "cv-continuity": { heading: "Continuity (1.6)", videos: [v("YFi5XzewhME", "Limits & Continuity", "ProfRobBob")] },
  "cv-slope-of-tangent": { heading: "Slope of a Tangent (1.2)", videos: [v("MNk7RnyU0mk", "Slope of Tangent Line, Derivative at a Point", "ProfRobBob")] },
  "cv-derivative-function": { heading: "The Derivative Function (2.1)", videos: [v("DRXKgyCkWMI", "Derivatives", "Krista King")] },
  "cv-polynomial-derivatives": { heading: "Derivative Rules (2.2)", videos: [v("Jnqe2_jt8Ac", "Basic Differentiation Rules", "ProfRobBob")] },
  "cv-product-rule": { heading: "Product & Quotient Rules (2.3 & 2.4)", videos: [v("QqF3i1pnyzU", "Derivatives... How?", "NancyPi")] },
  "cv-quotient-rule": { heading: "Product & Quotient Rules (2.3 & 2.4)", videos: [v("QqF3i1pnyzU", "Derivatives... How?", "NancyPi")] },
  "cv-chain-rule": { heading: "Chain Rule (2.5)", videos: [v("qby4iORgoK8", "Chain rule, with product rule", "Krista King")] },
  "cv-chain-rule-2": { heading: "MORE CHAIN RULE!", videos: [v("MvQkDW7aHV0", "Chain Rule: Harder Algebraic Examples", "ProfRobBob")] },
  "cv-velocity-acceleration": { heading: "Higher Order Derivatives (3.1)", videos: [v("4uzZlXLbtvk", "Higher Order Derivative Introduction", "ProfRobBob")] },
  "cv-critical-points": { heading: "Local Maxima & Minima (4.2)", videos: [v("PBKnttVMbV4", "First Derivative Test, Relative Extrema", "ProfRobBob")] },
  "cv-concavity": { heading: "Concavity & Points of Inflection (4.4)", videos: [v("3TJLOCYrTes", "Concavity and Inflection Points", "The Infinite Looper")] },
  "cv-curve-sketching-polynomial": { heading: "Curve Sketching (4.5)", videos: [v("-CuQgiT1Pcs", "All about GRAPH SKETCHING!!", "Krista King")] },
  "cv-curve-sketching-rational": { heading: "Sketching a Rational Function", videos: [v("Y7IkpLtRH8g", "Curve Sketching: Sketch a Rational Function", "The Infinite Looper")] },
  "cv-optimization": { heading: "Optimization I", videos: [v("mamH094uw_U", "Optimization", "Krista King")] },
  "cv-optimization-2": { heading: "Optimization II", videos: [v("_boUEAuCKsM", "Optimization Problems: Volume", "ProfRobBob")] },
  "cv-economics-science": { heading: "Optimization III", videos: [v("R_ItOGnP9S0", "Hot Dogs: Maximizing Revenue", "Pat Riley")] },
  "cv-implicit-differentiation": { heading: "Implicit Differentiation", videos: [v("Sd9wClEaaAM", "Implicit Differentiation: 3 Examples", "ProfRobBob")] },
  "cv-related-rates": { heading: "Related Rates", videos: [v("Vi5KBiXg0Co", "Related Rates", "Krista King")] },
  "cv-derivative-ex": { heading: "Derivatives of Exponential Functions (5.1)", videos: [v("-oLrRuZ9zgM", "Derivative of the Natural Exponential Function eˣ", "ProfRobBob")] },
  "cv-derivative-bx": { heading: "Derivatives of Exponential Functions (5.2)", videos: [v("usc7MDoymgQ", "Derivative of Exponential Functions, Base a", "ProfRobBob")] },
  "cv-derivative-sin-cos": { heading: "Derivatives of Trig Functions · Chain Rules with Trig Functions (5.4)", videos: [v("SRj8DGWo_ik", "Derivatives with Sine and Cosine", "ProfRobBob"), v("Rw4NdMRa5bU", "Chain rule with trig functions", "Krista King")] },
  "cv-derivative-tan": { heading: "MORE Chain Rule (5.5)!!!", videos: [v("gLYNlCarAmU", "Chain Rule with Trig Functions: Harder Examples", "ProfRobBob")] },
  "cv-derivative-logs": { heading: "Derivatives of Log Functions · Logarithmic Differentiation", videos: [v("0YH8BrlVTqk", "Derivatives of Logarithmic Functions", "Patrick J"), v("gOXXfoKo-I4", "Logarithmic Differentiation", "StraighterLine")] },
  "cv-intro-vectors": { heading: "Intro to Vectors (6.1)", videos: [v("_YkIivLaVJs", "Introduction to Vectors", "rootmath")] },
  "cv-vector-addition": { heading: "Adding and Subtracting Geometric and Algebraic Vectors (6.2/6.6)", videos: [v("ci29I7a0HI8", "Adding and Subtracting Vectors", "Mario's Math Tutoring")] },
  "cv-scalar-multiplication": { heading: "Multiplying a Vector by a Scalar (6.3)", videos: [v("QrIlnvLVAyw", "Vector operations: addition, subtraction & scalar multiplication", "Joy Zhou")] },
  "cv-vectors-r2-r3": { heading: "Algebraic Vectors in 3D (6.5)", videos: [v("EzJP9uwV3ms", "Plotting Points in a 3D Coordinate System", "The Organic Chemistry Tutor")] },
  "cv-algebraic-vectors-r2": { heading: "Magnitude of a Vector (6.6)", videos: [v("MoHMw0ZO7bU", "Length of a 3-Dimensional Vector", "rootmath")] },
  "cv-vectors-forces": { heading: "Forces (7.1)", videos: [v("9wKpDpYT0S8", "Tension in Chain: Vector Application", "Anil Kumar")] },
  "cv-velocity": { heading: "Velocity (7.2)", videos: [v("ukhhw5JqLKs", "Tough Velocity Example: Plane, Wind and Ground Velocity", "AllThingsMathematics"), v("Q5e1BjuPHts", "Word Problems Involving Velocity or Forces", "Patrick J")] },
  "cv-dot-product-algebraic": { heading: "The Dot Product of Algebraic Vectors (7.4)", videos: [v("p8BZTFNSKIw", "Dot Product & Angle Between Vectors", "ProfRobBob")] },
  "cv-cross-product": { heading: "The Cross Product (7.6)", videos: [v("pWbOisq1MJU", "Cross Product of Two Vectors Explained!", "The Organic Chemistry Tutor")] },
  "cv-dot-cross-applications": { heading: "Applications of the Dot and Cross Products (7.7)", videos: [v("MoHMw0ZO7bU", "Length of a 3-Dimensional Vector", "rootmath")] },

  // MHF4U
  "af-polynomial-division": { heading: "Long Division · Synthetic Division (3.5)", videos: [v("RPXMBIFG_W4", "How to do Long Division with Polynomials", "NancyPi"), v("u0ep4v_bweQ", "Synthetic Division & Remainder Theorem", "ProfRobBob")] },
  "af-remainder-theorem": { heading: "Factoring Polynomials (3.6)", videos: [v("_IPqCaspZOs", "The Factor Theorem and The Remainder Theorem", "Randy Anderson")] },
  "af-factor-theorem": { heading: "Factoring Polynomials (3.6)", videos: [v("_IPqCaspZOs", "The Factor Theorem and The Remainder Theorem", "Randy Anderson")] },
  "af-sum-difference-cubes": { heading: "Sum & Difference of CUBES (3.7)", videos: [v("5d66M3NrGug", "Factoring Polynomials: Sum & Difference of Cubes", "ProfRobBob")] },
  "af-linear-inequalities": { heading: "Inequalities I (4.2)", videos: [v("ONuIIvgkE3c", "How to Solve Inequalities", "NancyPi"), v("L_fg21hI9TY", "Solving Double Inequalities", "Steve Crow")] },
  "af-polynomial-inequalities": { heading: "Inequalities II (4.3)", videos: [v("0N1dFJl9oAI", "Solving Polynomial Inequalities", "ProfRobBob"), v("idBbsanc8BQ", "Solve a polynomial inequality using a table", "MySecretMathTutor")] },
  "af-definition-of-log": { heading: "Intro to LOGS (8.3)", videos: [v("Zw5t6BTQYRU", "Logarithms... How?", "NancyPi")] },
  "af-log-laws": { heading: "LOG Laws (8.4)", videos: [v("AKzLNUjf2KM", "Use laws of logarithms to simplify", "Krista King")] },
  "af-exponential-equations": { heading: "Solving Exponential Equations (8.5)", videos: [v("fO06womr41k", "Solving Equations with Logarithms Pt 1", "ProfRobBob"), v("NRjfc_u-vyQ", "Solving Equations with Logarithms Pt 2", "ProfRobBob")] },
  "af-log-equations": { heading: "Solving Logarithmic Equations (8.6)", videos: [v("ExbzXBS5W-k", "Techniques for Solving Logarithmic Equations", "AlRichards314")] },
  "af-factored-form": { heading: "Polynomial Functions in FACTORED FORM (3.2–3.3)", videos: [v("0F3_EIOqVcw", "Use X-Intercepts to Graph a Polynomial Function", "Glenn Olson")] },
  "af-transforming-polynomials": { heading: "Cubic and Quartic Graphs (3.4)", videos: [v("Iu8ZA50JWZs", "Transformations of cubic and quartic functions", "J Mills")] },
  "af-reciprocal-linear": { heading: "Graphs of Reciprocal Functions (LINEAR) (5.1 + 5.3)", videos: [v("LFjf22W9RBo", "Graphing Rational Functions Part 1", "ProfRobBob")] },
  "af-rational-functions": { heading: "Graphs of Reciprocal Functions (LINEAR) (5.1 + 5.3)", videos: [v("LFjf22W9RBo", "Graphing Rational Functions Part 1", "ProfRobBob")] },
  "af-reciprocal-quadratic": { heading: "Graphs of Reciprocal Functions (QUADRATIC) (5.1)", videos: [v("qGTeTOPOGKE", "Reciprocal of a Quadratic Function Part 1", "AlRichards314"), v("o4HICjlFjqY", "Reciprocal of a Quadratic Function Part 2", "AlRichards314")] },
  "af-rational-special-cases": { heading: "Special Cases (HOLES) (5.2)", videos: [v("K6YcEAMs_eU", "Graphing Rational Functions Part 2", "ProfRobBob")] },
  "af-radian-measure": { heading: "Radian Measure (6.1)", videos: [v("l6hSY2Pcch0", "Radians and Degrees", "NancyPi")] },
  "af-trig-transformations": { heading: "Graphing Sinusoidal Functions (6.4)", videos: [v("c1VD_LEs5ZY", "Graphing Sine & Cosine without a Calculator", "ProfRobBob")] },
  "af-sinusoidal-equation": { heading: "Equations of Sinusoidal Functions (6.4)", videos: [v("tZ-25bp24pE", "Equation of Sine and Cosine from a Graph", "ProfRobBob")] },
  "af-simple-identities": { heading: "Solving Trig Identities I (7.4)", videos: [v("qa_dBedoT7A", "Verifying Trigonometric Identities Pt 1", "ProfRobBob"), v("q8k-sS7qRts", "Verifying Trigonometric Identities Pt 2", "ProfRobBob"), v("mAnw4ImaPK0", "Verifying Trigonometric Identities Pt 3", "ProfRobBob")] },
  "af-complex-identities": { heading: "Solving Trig Identities II (7.4)", videos: [v("OYfeClZiNEU", "Verifying Identities Involving Sum & Difference", "ProfRobBob"), v("aswSc7HZQ7c", "Proofs Involving Half and Double Angles", "ProfRobBob")] },
  "af-linear-trig-equations": { heading: "Solving Linear Trig Equations (7.5)", videos: [v("IWeuFrtwXkY", "Solving Trigonometric Equations: Finding All Solutions", "MathTV"), v("wvwCwUxxIkE", "Trig Equations: Multiple Angles, 0 to 2π", "ProfRobBob")] },
  "af-quadratic-trig-equations": { heading: "Solving Quadratic Trig Equations (7.6)", videos: [v("HHFtLmRXceg", "How to Solve Trigonometric Equations by Factoring", "eHow")] },
};

/** Extra videos on a unit page that don't belong to one outline lesson. */
export const bonus: Record<string, VideoGroup> = {
  "mcv4u-1": { heading: "Bonus Lesson! YAY! LIMITS @ INFINITY!", videos: [v("HZ7oPwn1-CE", "Limits at infinity", "Krista King")] },
};

/* ---------- 11 College (videos + goals, copied from the original site) ---------- */

export type CollegeUnit = { n: number; title: string; topics: { heading: string; videos: Video[] }[]; goals: string[] };

export const college = {
  code: "MBF3C",
  title: "11 College Math",
  memes: [
    { src: "/memes/grumpy-homework.jpg", alt: "Grumpy cat: I can't wait to do some math homework!", href: "/docs/college-11-outline.doc", label: "Course outline (DOC)" },
    { src: "/memes/fry-outline.jpg", alt: "Fry: Where'd I put my course outline?", href: "/docs/college-11-campion-outline.doc", label: "Campion outline (DOC)" },
  ] as Meme[],
  units: [
    {
      n: 1, title: "Trigonometry",
      topics: [
        { heading: "1.1 Find a Missing Side", videos: [v("pkjuVZUdcvo", "Right Triangle Trigonometry: Finding Missing Sides", "ProfRobBob")] },
        { heading: "1.1 Find a Missing Side & Angle", videos: [v("zbB_SddM6Gs", "SOHCAHTOA: how to find missing sides and angles", "Oxford Mathematics Education")] },
        { heading: "1.3 Sine Law (Missing Side)", videos: [v("A5ayAur2hJE", "Using the Law of Sines to Find the Missing Side", "vinteachesmath")] },
        { heading: "1.3 Sine Law (Missing Angle)", videos: [v("GjJEOnwT5MA", "Finding Angles Using the Sine Rule", "VividMath")] },
        { heading: "1.4 Cosine Law (Missing Angle)", videos: [v("MLCl8pMnVHk", "The Cosine Rule (Missing Angles)", "Maths Made Easy")] },
        { heading: "Bonus Lesson! YAY! Solving a Triangle", videos: [v("07w-wk8kRRE", "Law of Cosines", "ProfRobBob")] },
      ],
      goals: [
        "Find the primary trigonometric ratios (SOH CAH TOA) for ANY right triangle.",
        "Use SOH CAH TOA to find the MISSING SIDES and ANGLES.",
        "Use SINE LAW to find a MISSING ANGLE (SSA) and a MISSING SIDE (SAA).",
        "Use COSINE LAW to find a MISSING ANGLE (SSS) and a MISSING SIDE (SAS).",
        "Solve a triangle (i.e. find all the missing sides and angles).",
        "Use trigonometry to solve WORD PROBLEMS (e.g. find the angle of elevation/depression, find a height/length).",
      ],
    },
    {
      n: 2, title: "Quadratic Relations I",
      topics: [
        { heading: "4.4 Graphing a Parabola", videos: [v("yUzlmMiRmPM", "Graphing using the step pattern", "Namrita Chouhan")] },
        { heading: "4.4 Finding the Equation of a Parabola", videos: [v("yHS6OQVE9QM", "Writing the equation for a parabola in vertex form", "Mrs. Beffert")] },
        { heading: "Parabolas in Real Life", videos: [v("He42k1xRpbQ", "Quadratic Functions and Parabolas in the Real World", "Jennifer Anderson")] },
        { heading: "Parabolas and Super Mario", videos: [v("E_0AHIaK48A", "Parabolas in Mario??!!", "the Ghost")] },
      ],
      goals: [
        "Recognize a QUADRATIC RELATION from a GRAPH, an EQUATION and a TABLE OF VALUES.",
        "SKETCH a graph of any parabola using the VERTEX (h, k) and the STEP PATTERN (a×1, a×3, a×5).",
        "Recognize all the TRANSFORMATIONS of a parabola (e.g. vertical stretch/compression, reflection, horizontal/vertical translation).",
        "Find the EQUATION of a parabola when given a graph of the parabola (by plugging in the vertex and another point).",
        "Solve WORD PROBLEMS involving parabolas.",
      ],
    },
    {
      n: 3, title: "Quadratic Relations II",
      topics: [
        { heading: "5.1 Multiplying Binomials (FOIL)", videos: [v("Axv7cqezipY", "FOIL Method for Multiplying Binomials", "MATHRoberg")] },
        { heading: "5.2 Vertex Form to Standard Form", videos: [v("z3vMeBv-wtg", "Vertex form to standard form", "dangarbo10")] },
        { heading: "5.3/5.4 Factoring", videos: [v("YtN9_tCaRQc", "Factoring Quadratics... How?", "NancyPi")] },
        { heading: "5.5 Finding the X-Intercepts", videos: [v("Z5MnP9da4EM", "How to Solve Quadratic Equations by Factoring", "NancyPi")] },
      ],
      goals: [
        "Expand binomials by multiplying them (i.e. FOIL Method).",
        "Use COMMON FACTORING, PRODUCT-SUM METHOD and DIFFERENCE OF SQUARES to factor expressions.",
        "Express quadratic relations in STANDARD FORM and FACTORED/X-INTERCEPT FORM.",
        "Find the Y-INTERCEPT (given the vertex form) and the X-INTERCEPTS (given the standard form).",
        "Solve WORD PROBLEMS involving parabolas using FACTORING.",
      ],
    },
    {
      n: 4, title: "One Variable Statistics",
      topics: [
        { heading: "3.1 Sampling Techniques", videos: [v("be9e-Q-jC-0", "Sampling: Simple Random, Convenience, Systematic, Cluster, Stratified", "Dr Nic's Maths and Stats")] },
        { heading: "3.2 Types of BIAS", videos: [v("b1DFUU7-_g0", "Bias", "Rob Garden")] },
        { heading: "3.4 Mean, Median & Mode", videos: [v("IV_m_uZOUgI", "Mean, Median, Mode", "Math Meeting")] },
        { heading: "3.5 Standard Deviation", videos: [v("3v6mYNPyDoY", "Standard deviation", "Math Meeting")] },
        { heading: "3.5 Interquartile Range", videos: [v("NIhELmGSqM8", "How to calculate interquartile range (IQR)", "Khan Academy")] },
        { heading: "3.5 Box and Whisker Plots", videos: [v("635ErzR9Xzc", "Box & Whisker Plots", "Marty Brandl")] },
      ],
      goals: [
        "Define and give examples of SAMPLING TECHNIQUES.",
        "Define, give examples and recognize BIAS (e.g. Sampling, Response, Non-Response and Measurement).",
        "Create HISTOGRAMS, BAR GRAPHS, CIRCLE GRAPHS and BOX AND WHISKER PLOTS.",
        "Find the MEASURES OF CENTRAL TENDENCY and MEASURES OF SPREAD for a set of data.",
        "Recognize COMMON DISTRIBUTIONS (e.g. normal, bi-modal and skewed) and give examples of each one.",
      ],
    },
    {
      n: 5, title: "Probability",
      topics: [
        { heading: "2.1 Experimental Probability", videos: [v("LEK1wEzygIM", "Experimental Probability", "Christina Modrell")] },
        { heading: "2.2 Theoretical Probability (DICE)", videos: [v("q3W1fnP7-ns", "Rolling Two Dice", "Mr. T's Math Videos")] },
        { heading: "2.2 Theoretical Probability", videos: [v("FJ60VgkSEnA", "Theoretical Probability", "Matthew Potthoff")] },
        { heading: "2.4 Making Predictions", videos: [v("8bK-xfh8-rY", "Making predictions with probability", "Khan Academy")] },
      ],
      goals: [
        "Find the EXPERIMENTAL PROBABILITY of an event occurring (e.g. the likelihood that it will snow).",
        "Find the THEORETICAL PROBABILITY of an event occurring (e.g. drawing a face card).",
        "Understand the difference between THEORETICAL and EXPERIMENTAL PROBABILITIES.",
        "Use probability to make PREDICTIONS about future outcomes.",
      ],
    },
    {
      n: 6, title: "Exponential Relations",
      topics: [
        { heading: "7.1 Exponent Laws", videos: [v("NmP7RoAey9U", "Laws of exponents", "Teacher Kris")] },
        { heading: "7.2 Negative Exponents", videos: [v("1Aex9IdNEBw", "Exponent Rules, Negative Exponents", "TheMathClips")] },
        { heading: "7.4 Graphing Exponential Relations", videos: [v("ls78_2UBcdY", "Graphing Exponential Functions: All You Need to Know!", "Patrick J")] },
        { heading: "7.5 Finding the Equation of an Exponential Relation", videos: [v("PEFKE_k9pDk", "Find an Exponential Decay Function Given Two Points", "Mathispower4u")] },
        { heading: "7.5 Exponential Growth/Decay", videos: [v("m5Tf6vgoJtQ", "Exponential growth and decay word problems", "Khan Academy")] },
        { heading: "7.6 Doubling Time Equation", videos: [v("Uk1yeSiAFyY", "Doubling Time", "Margaret Claypool")] },
      ],
      goals: [
        "Use the EXPONENT LAWS to simplify and evaluate powers (e.g. multiplying and dividing powers, power of a power, negative exponents, zero exponent).",
        "GRAPH EXPONENTIAL RELATIONS (growth and decay) using a T-table.",
        "Find the EQUATION of an exponential relation given a graph.",
        "Use exponential relations to solve WORD PROBLEMS (e.g. half life, doubling time).",
      ],
    },
    {
      n: 7, title: "Compound Interest & Personal Finance",
      topics: [
        { heading: "8.1 Simple Interest", videos: [v("B3IdfBcXrLA", "Understanding Simple Interest and Compound Interest", "Patrick J")] },
        { heading: "8.2 Compound Interest", videos: [v("ZNM69RWZFzI", "Compound Interest (Future Value)", "Nabifroese Math Videos")] },
        { heading: "8.3 Present Value", videos: [v("Epi-w2vZMTs", "Present Value Questions for Compound Interest", "Nabifroese Math Videos")] },
        { heading: "8.4 TVM SOLVER", videos: [v("86JRHj0oUPQ", "How to use the TVM Solver TI-84", "Andrew Borne")] },
      ],
      goals: [
        "Use the SIMPLE INTEREST FORMULA to find the future value of a loan/investment.",
        "Use the COMPOUND INTEREST FORMULA to find the future value of a loan/investment.",
        "Use the COMPOUND INTEREST FORMULA to find the present value of a loan/investment.",
        "Use the TVM SOLVER to solve various problems (e.g. what interest rate would you need, how long would you need to invest your money, finding monthly payments).",
        "Compare various INVESTMENTS/ACCOUNTS (e.g. GIC, mutual funds, RRSP, RESP, TFSA).",
        "Understand the COSTS associated with OWNING and OPERATING a vehicle (e.g. insurance, finance payments, leasing, fuel, depreciation).",
      ],
    },
  ] as CollegeUnit[],
};
