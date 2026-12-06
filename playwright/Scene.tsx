import { Excalidraw } from "../packages/excalidraw";

import { loadScene } from "./scenes";

import type { SceneName } from "./sceneNames";

export const Scene = ({
  name,
  theme,
  zen = true,
  generation = 0,
}: {
  name: SceneName | null;
  theme: "light" | "dark";
  zen?: boolean;
  /** a new value remounts the editor (initialData is read on mount only) */
  generation?: number;
}) => (
  <Excalidraw
    key={generation}
    theme={theme}
    zenModeEnabled={zen}
    initialData={{
      elements: name ? loadScene(name) : [],
      appState: { viewBackgroundColor: "#ffffff" },
      scrollToContent: true,
    }}
  />
);
