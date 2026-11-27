import { useState } from "react";
import type { GameOptions, VariantId } from "@tafl/engine";
import { StartScreen } from "./screens/StartScreen";
import { GameScreen } from "./screens/GameScreen";

/** What the player chose on the start screen. null = no game started yet. */
type GameSetup = { variant: VariantId; options: GameOptions } | null;

/**
 * The whole app. For now there are only two screens, so a single state variable
 * decides which one to show. A router can replace this later if we need more screens.
 */
export function App() {
  const [setup, setSetup] = useState<GameSetup>(null);

  if (setup === null) {
    return <StartScreen onStart={(variant, options) => setSetup({ variant, options })} />;
  }

  return (
    <GameScreen
      variant={setup.variant}
      options={setup.options}
      onExit={() => setSetup(null)}
    />
  );
}
