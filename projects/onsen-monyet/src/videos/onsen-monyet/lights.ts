// Light presets per time of day. The sun is CAMERA-RELATIVE and frozen per shot (world.ts update()):
// az = degrees from the shot camera's forward axis (0 = sun straight ahead = backlight, +90 = screen right,
// 180 = behind camera), el = elevation. lit/shade/lift are LINEAR RGB multipliers for shade.ts (may exceed 1).
// Field names follow lighting.md 9.1 exactly (the CHAR and POST agents read them); values are tuned on renders.
type C3 = [number, number, number];
export type LightPreset = {
  az: number; el: number;
  lit: C3; shade: C3; lift: C3; lambert: number; sideK: number; term: number;      // world two-tone (shade.ts)
  charTint: C3; charShade: number; charGrad: number; bodyGrad: number; sideTint: C3; // character cards (cast.ts)
  blob: C3; actorShadow: boolean;                                                    // contact blobs / card shadows
  top: string; hor: string; skyCurve: C3; fog: string; fogNear: number; fogFar: number; sunDisc: string; // depth.md 6.5
  sunCol: string; sunI: number; sky: string; ground: string; hemiI: number;         // three lights (unpatched mats only)
  bias: number; normalBias: number;
};
export type LightName = "day" | "golden" | "storm" | "night";
export const LIGHTS: Record<LightName, LightPreset> = {
  day: {
    az: 150, el: 34,
    lit: [1.58, 1.5, 1.33], shade: [0.3, 0.29, 0.36], lift: [0.05, 0.06, 0.11], lambert: 0.35, sideK: 0.84, term: 0.2,
    // FACES UNLIT (4 Des 2026 rule): character
    // cards take NO scene tint and NO gradient —
    // charTint 1/1/1, charGrad 0, sideTint 1/1/1;
    // the grade applies to the world only. The
    // torso keeps a whisper of body gradient.
    charTint: [1.0, 1.0, 1.0], charShade: 0.92, charGrad: 0.0, bodyGrad: 0.08, sideTint: [1.0, 1.0, 1.0],
    blob: [0.62, 0.58, 0.58], actorShadow: false,
    top: "#3e7fd2", hor: "#b8d0ec", skyCurve: [0.0, 0.5, 0.6], fog: "#b8d0ec", fogNear: 25, fogFar: 300, sunDisc: "#000000",
    sunCol: "#fff3e0", sunI: 2.8, sky: "#dcecff", ground: "#b49a78", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
  golden: {
    az: 150, el: 34,
    lit: [1.5, 0.68, 0.24], shade: [0.38, 0.28, 0.27], lift: [0.10, 0.07, 0.05], lambert: 0.35, sideK: 0.82, term: 0.07,
    charTint: [1.0, 0.78, 0.56], charShade: 0.88, charGrad: 0.1, bodyGrad: 0.25, sideTint: [0.85, 0.80, 0.95],
    blob: [0.72, 0.62, 0.55], actorShadow: true,
    top: "#6a4f8c", hor: "#ffd08a", skyCurve: [0.05, 0.6, 1.0], fog: "#e59d78", fogNear: 40, fogFar: 300, sunDisc: "#ffcf9e",
    sunCol: "#ffab5e", sunI: 4.2, sky: "#d8b0b8", ground: "#8a6a60", hemiI: 0.75,
    bias: -0.0006, normalBias: 0.03,
  },
  storm: {
    // a grey November morning on Puget Sound: flat, desaturated, the sun a rumour behind cloud
    az: 105, el: 34,
    lit: [1.18, 1.2, 1.26], shade: [0.34, 0.36, 0.44], lift: [0.07, 0.08, 0.13], lambert: 0.42, sideK: 0.9, term: 0.3,
    charTint: [0.94, 0.96, 1.02], charShade: 0.88, charGrad: 0.05, bodyGrad: 0.16, sideTint: [0.9, 0.93, 1.0],
    blob: [0.55, 0.56, 0.66], actorShadow: false,
    top: "#5d748e", hor: "#a7b4c0", skyCurve: [0.0, 0.5, 0.6], fog: "#a7b4c0", fogNear: 22, fogFar: 260, sunDisc: "#000000",
    sunCol: "#dfe8f2", sunI: 1.7, sky: "#c3cedb", ground: "#5f6a72", hemiI: 0.6,
    bias: -0.00025, normalBias: 0.015,
  },
  night: {
    // NIGHT (unused by this episode — kept for the
    // shared preset table): a dark set where the
    // CHARACTERS stay readable via front-left
    // cool key (az 150, NEVER a backlight).
    az: 150, el: 32,
    lit: [0.92, 1.02, 1.45], shade: [0.3, 0.36, 0.58], lift: [0.1, 0.13, 0.24], lambert: 0.42, sideK: 0.9, term: 0.22,
    charTint: [0.95, 1.0, 1.1], charShade: 0.82, charGrad: 0.05, bodyGrad: 0.16, sideTint: [0.9, 0.95, 1.08],
    blob: [0.16, 0.2, 0.38], actorShadow: false,
    top: "#081426", hor: "#12283f", skyCurve: [0.0, 0.5, 0.6], fog: "#0a1424", fogNear: 8, fogFar: 60, sunDisc: "#000000",
    sunCol: "#a9c6ff", sunI: 1.5, sky: "#33507e", ground: "#131c28", hemiI: 0.55,
    bias: -0.00025, normalBias: 0.015,
  },
};

/** world-only look per light (sky stops by elevation in degrees, river colours, cloud palette). All colours are
 *  ON-SCREEN targets under the current PBR-Neutral tone map; world.ts pre-inverts the tone map (shade.ts untone). */
export type WorldLook = {
  sky: { c: string[]; e: number[] };                         // 5 stops: c[i] at elevation e[i] (deg), smoothstep between
  water: { near: string; mid: string; far: string; crest: string; trough: string; glint: string; shade: C3 };
  bounce: C3;                                                 // shade.ts uBounce: albedo x bounce on shaded faces turned to the lens
  sat: number;                                                // shade.ts uSat: world albedo saturation (1 = as painted)
  cloud: { lit: string; mid: string; shade: string };
};
export const LOOK: Record<LightName, WorldLook> = {
  day: {
    // depth.md 2.2: horizon #9fb6e6 just above the skyline, upper sky #5e93d9 at ~20 deg (grade: frame top #5997e2)
    sky: { c: ["#b8d0ec", "#9cbfea", "#6a9fe0", "#4f8cdb", "#3373cc"], e: [0, 3, 8, 16, 40] },
    water: { near: "#22a7b6", mid: "#167fb2", far: "#1a5596", crest: "#7ddfe8", trough: "#0e4a80", glint: "#ffffff", shade: [0.5, 0.56, 0.72] },
    cloud: { lit: "#fbf8f1", mid: "#e1e5f3", shade: "#c3cbe9" },
    bounce: [0, 0, 0],
    sat: 1.08,
  },
  golden: {
    // golden hour, not dusk: #ffd08a horizon, peach/orange through ~10 deg, warm rose at 20, muted warm mauve only near the top
    // (the golden grade adds ~+11/255 blue to shadows/mids, so these lean warm)
    sky: { c: ["#eaa26e", "#e29468", "#d3866e", "#b57d88", "#86708c"], e: [0, 4, 10, 20, 40] },
    water: { near: "#1e3a6e", mid: "#355f96", far: "#d4a48e", crest: "#d9a088", trough: "#16294f", glint: "#ffe2b0", shade: [0.42, 0.46, 0.72] },
    cloud: { lit: "#ffd2a8", mid: "#f2a08f", shade: "#a98fc4" },
    bounce: [0.04, 0.02, 0.0],
    sat: 0.94,
  },
  storm: {
    sky: { c: ["#a7b4c0", "#93a5b8", "#75899f", "#5d748e", "#47607e"], e: [0, 3, 8, 16, 40] },
    water: { near: "#3d6a80", mid: "#2f5a78", far: "#274b6e", crest: "#9fc4cc", trough: "#1d3c5c", glint: "#dfe9ee", shade: [0.52, 0.56, 0.7] },
    cloud: { lit: "#c9d1d9", mid: "#a8b2bd", shade: "#7e8b99" },
    bounce: [0, 0, 0],
    sat: 0.92,
  },
  night: {
    sky: { c: ["#12283f", "#0e2036", "#0a1828", "#060f1c", "#040a14"], e: [0, 3, 8, 16, 40] },
    water: { near: "#1d4a66", mid: "#14344e", far: "#0c2236", crest: "#8fd8e8", trough: "#06121f", glint: "#cfeeff", shade: [0.4, 0.48, 0.68] },
    cloud: { lit: "#5a708c", mid: "#3d5069", shade: "#27394f" },
    bounce: [0.02, 0.03, 0.05],
    sat: 1.0,
  },
};
