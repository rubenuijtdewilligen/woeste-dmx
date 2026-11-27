import { hsvToRgb } from "./hsv.js";
import {
  NO_GREEN_ADDRESSES,
  NO_RED_ADDRESSES,
  ONLY_RED_ADDRESSES,
} from "../config/fixtures.js";

export const PALETTE_DEFS = {
  rainbow: {
    name: "Regenboog",
    rainbow: true,
    spots: null,
  },
  red: {
    name: "Rood",
    c1: [255, 0, 0],
    c2: [255, 0, 0],
    spots: [1, 1],
  },
  green: {
    name: "Groen",
    c1: [0, 255, 0],
    c2: [0, 255, 0],
    spots: [4, 4],
  },
  blue: {
    name: "Blauw",
    c1: [0, 90, 255],
    c2: [0, 90, 255],
    spots: [7, 7],
  },
  yellow: {
    name: "Geel",
    c1: [255, 210, 0],
    c2: [255, 210, 0],
    spots: [2, 2],
  },
  cyan: {
    name: "Cyaan",
    c1: [0, 235, 255],
    c2: [0, 235, 255],
    spots: [3, 3],
  },
  pink: {
    name: "Roze",
    c1: [255, 0, 150],
    c2: [255, 0, 150],
    spots: [6, 6],
  },
  white: {
    name: "Wit",
    c1: [255, 255, 255],
    c2: [255, 255, 255],
    spots: [0, 0],
  },
  "blue-pink": {
    name: "Blauw / Roze",
    c1: [0, 90, 255],
    c2: [255, 0, 150],
    spots: [7, 6],
  },
  "red-blue": {
    name: "Rood / Blauw",
    c1: [255, 0, 0],
    c2: [0, 90, 255],
    spots: [1, 7],
  },
  "red-yellow": {
    name: "Rood / Geel",
    c1: [255, 0, 0],
    c2: [255, 210, 0],
    spots: [1, 2],
  },
  "cyan-pink": {
    name: "Cyaan / Roze",
    c1: [0, 235, 255],
    c2: [255, 0, 150],
    spots: [3, 6],
  },
  "green-blue": {
    name: "Groen / Blauw",
    c1: [0, 255, 0],
    c2: [0, 90, 255],
    spots: [4, 7],
  },
  "orange-purple": {
    name: "Oranje / Roze",
    c1: [255, 120, 0],
    c2: [255, 0, 180],
    spots: [5, 6],
  },
};

function applyHardwareLimits(r, g, b, address, { compensate = false } = {}) {
  let outR = r;
  let outG = g;
  let outB = b;

  // Par kan fysiek alleen rood maken
  if (ONLY_RED_ADDRESSES.includes(address)) {
    if (compensate) {
      const intensity = Math.max(outR, outG, outB);
      return [intensity, 0, 0];
    }
    // Alleen aan bij puur rood (zonder groen of blauw)
    if (r > 0 && g === 0 && b === 0) {
      return [r, 0, 0];
    }
    return [0, 0, 0];
  }

  // Par mist fysiek groen
  if (NO_GREEN_ADDRESSES.includes(address)) {
    if (compensate && outG > 0) {
      const greenCompensate = Math.round(outG * 0.5);
      outR = Math.min(255, outR + greenCompensate);
      outB = Math.min(255, outB + greenCompensate);
    } else if (!compensate && g > 0) {
      return [0, 0, 0];
    }
    outG = 0;
  }

  // Par mist fysiek rood
  if (NO_RED_ADDRESSES.includes(address)) {
    if (compensate && outR > 0) {
      const redCompensate = Math.round(outR * 0.5);
      outG = Math.min(255, outG + redCompensate);
      outB = Math.min(255, outB + redCompensate);
    } else if (!compensate && r > 0) {
      return [0, 0, 0];
    }
    outR = 0;
  }

  return [outR, outG, outB];
}

export function getParColor(
  paletteName,
  idx,
  parAddresses,
  moveStep,
  isFlipped,
) {
  const address = parAddresses[idx];
  const totalPars = parAddresses.length;
  const def = PALETTE_DEFS[paletteName] || PALETTE_DEFS["blue-pink"];

  if (paletteName === "rainbow" || def.rainbow) {
    const hue = (moveStep * 0.15 + idx / totalPars) % 1;
    const [r, g, b] = hsvToRgb(hue, 1, 1);
    return applyHardwareLimits(r, g, b, address, { compensate: true });
  }

  const colorA = isFlipped ? def.c2 : def.c1;
  const colorB = isFlipped ? def.c1 : def.c2;
  const [r, g, b] = idx % 2 === 0 ? colorA : colorB;

  return applyHardwareLimits(r, g, b, address, { compensate: false });
}

export function getSpotColorIndices(paletteName, moveStep, isFlipped) {
  const def = PALETTE_DEFS[paletteName] || PALETTE_DEFS["blue-pink"];

  if (paletteName === "rainbow" || def.rainbow) {
    const baseIndex = (Math.floor(moveStep * 1.5) % 7) + 1;
    const colorIndexA = baseIndex;
    const colorIndexB = ((baseIndex + 2) % 7) + 1;
    return {
      finalSpotColorA: isFlipped ? colorIndexB : colorIndexA,
      finalSpotColorB: isFlipped ? colorIndexA : colorIndexB,
    };
  }

  const [spotA, spotB] = def.spots || [0, 0];
  return {
    finalSpotColorA: isFlipped ? spotB : spotA,
    finalSpotColorB: isFlipped ? spotA : spotB,
  };
}
