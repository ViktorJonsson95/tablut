import { useState } from "react";
import { VARIANTS } from "@tafl/engine";
import type { VariantId } from "@tafl/engine";
import { guideFor } from "../guide/content";
import { RuleExample } from "../guide/RuleExample";

type Props = {
  initialVariant: VariantId;
  onBack: () => void;
};

/** The rules guide, with one tab per variant. */
export function RulesScreen({ initialVariant, onBack }: Props) {
  const [variant, setVariant] = useState<VariantId>(initialVariant);

  return (
    <main className="screen rules">
      <header>
        <button onClick={onBack}>← Back</button>
        <span>Rules</span>
      </header>

      <div className="choices">
        {Object.values(VARIANTS).map((v) => (
          <button
            key={v.id}
            className={v.id === variant ? "choice selected" : "choice"}
            onClick={() => setVariant(v.id)}
          >
            {v.name}
          </button>
        ))}
      </div>

      {guideFor(variant).map((section) => (
        <section key={section.title} className="rule-section">
          <h2>{section.title}</h2>
          {section.text.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.examples && (
            <div className="rule-examples">
              {section.examples.map((example) => (
                <RuleExample key={example.caption} example={example} />
              ))}
            </div>
          )}
        </section>
      ))}

      <button onClick={onBack}>← Back</button>
    </main>
  );
}
