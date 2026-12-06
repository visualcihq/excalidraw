import { reseed } from "../packages/common/src";
import { convertToExcalidrawElements } from "../packages/excalidraw";

import arrowsOne from "./fixtures/arrows-one.json";
import arrowsTwo from "./fixtures/arrows-two.json";

import type { SceneName } from "./sceneNames";

type Skeleton = Parameters<typeof convertToExcalidrawElements>[0];

const fillStyles = ["hachure", "cross-hatch", "solid"] as const;
const strokeStyles = ["solid", "dashed", "dotted"] as const;
const arrowheads = [
  null,
  "arrow",
  "bar",
  "dot",
  "circle",
  "circle_outline",
  "triangle",
  "triangle_outline",
  "diamond",
  "diamond_outline",
] as const;

const shapes = (): Skeleton => {
  const elements: Skeleton = [];
  (["rectangle", "diamond", "ellipse"] as const).forEach((type, row) => {
    fillStyles.forEach((fillStyle, i) => {
      strokeStyles.forEach((strokeStyle, j) => {
        elements.push({
          type,
          x: 40 + (i * 3 + j) * 150,
          y: 40 + row * 220,
          width: 120,
          height: 120,
          backgroundColor: ["#ffc9c9", "#b2f2bb", "#a5d8ff"][i],
          fillStyle,
          strokeStyle,
          roughness: j,
          label: { text: `${fillStyle}\n${strokeStyle}` },
        });
      });
    });
  });
  return elements;
};

const arrows = (): Skeleton => {
  const elements: Skeleton = [];
  arrowheads.forEach((head, i) => {
    // a long arrow, and one whose last segment is short (arrowheads fit to it)
    elements.push({
      type: "arrow",
      x: 40,
      y: 40 + i * 60,
      width: 300,
      height: 0,
      endArrowhead: head,
      startArrowhead: head === "arrow" ? "dot" : null,
      label: { text: head ?? "none" },
    });
    elements.push({
      type: "arrow",
      x: 420,
      y: 40 + i * 60,
      points: [
        [0, 0],
        [200, 30],
        [212, 30],
      ],
      endArrowhead: head,
      strokeWidth: 4,
    });
  });
  // bound arrows between shapes
  elements.push(
    {
      type: "rectangle",
      id: "a",
      x: 760,
      y: 60,
      width: 160,
      height: 80,
      label: { text: "start" },
    },
    {
      type: "ellipse",
      id: "b",
      x: 1040,
      y: 300,
      width: 160,
      height: 100,
      label: { text: "end" },
    },
    {
      type: "arrow",
      x: 920,
      y: 100,
      width: 200,
      height: 250,
      start: { id: "a" },
      end: { id: "b" },
      label: { text: "bound" },
    },
  );
  return elements;
};

const text = (): Skeleton => {
  const fonts: [number, string][] = [
    [5, "Excalifont"],
    [6, "Nunito"],
    [8, "Comic Shanns"],
    [1, "Virgil (legacy)"],
    [2, "Helvetica (legacy)"],
    [3, "Cascadia (legacy)"],
  ];
  const elements: Skeleton = fonts.map(([fontFamily, name], i) => ({
    type: "text",
    x: 40,
    y: 40 + i * 70,
    text: `${name}: The quick brown fox jumps over the lazy dog 0123456789`,
    fontFamily,
    fontSize: 28,
  }));
  (["left", "center", "right"] as const).forEach((textAlign, i) => {
    elements.push({
      type: "rectangle",
      x: 40 + i * 300,
      y: 500,
      width: 260,
      height: 160,
      label: {
        text: `${textAlign} aligned text that wraps inside its container`,
        textAlign,
      },
    });
  });
  return elements;
};

export const loadScene = (name: SceneName) => {
  // same seeds (rough.js strokes, ids) on every run
  reseed(1);
  switch (name) {
    case "arrows-one":
      return arrowsOne as any;
    case "arrows-two":
      return arrowsTwo as any;
    case "shapes":
      return convertToExcalidrawElements(shapes(), { regenerateIds: false });
    case "arrows":
      return convertToExcalidrawElements(arrows(), { regenerateIds: false });
    case "text":
      return convertToExcalidrawElements(text(), { regenerateIds: false });
  }
};
