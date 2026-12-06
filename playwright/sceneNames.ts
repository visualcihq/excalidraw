// The fixture scenes (playwright/scenes.ts builds them in the browser).
export const sceneNames = [
  "arrows-one",
  "arrows-two",
  "shapes",
  "arrows",
  "text",
] as const;
export type SceneName = typeof sceneNames[number];
