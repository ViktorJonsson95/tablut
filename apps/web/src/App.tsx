import { useState } from "react";
import type { GameOptions, VariantId } from "@tafl/engine";
import type { Opponent } from "./hooks/useGame";
import { StartScreen } from "./screens/StartScreen";
import { GameScreen } from "./screens/GameScreen";
import { RulesScreen } from "./screens/RulesScreen";

/** Which screen is shown, and the data that screen needs. */
type Screen =
  | { name: "start" }
  | { name: "rules"; variant: VariantId }
  | { name: "game"; variant: VariantId; options: GameOptions; opponent: Opponent };

/**
 * The whole app. A single state variable decides which screen to show.
 * A router can replace this later if we need real URLs for the screens.
 */
export function App() {
  const [screen, setScreen] = useState<Screen>({ name: "start" });
  const toStart = () => setScreen({ name: "start" });

  switch (screen.name) {
    case "start":
      return (
        <StartScreen
          onStart={(variant, options, opponent) => setScreen({ name: "game", variant, options, opponent })}
          onShowRules={(variant) => setScreen({ name: "rules", variant })}
        />
      );
    case "rules":
      return <RulesScreen initialVariant={screen.variant} onBack={toStart} />;
    case "game":
      return (
        <GameScreen
          variant={screen.variant}
          options={screen.options}
          opponent={screen.opponent}
          onExit={toStart}
        />
      );
  }
}
