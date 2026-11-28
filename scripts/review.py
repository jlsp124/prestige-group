"""Run the installed Creative Engine panel on the client-approved Prestige rubric."""

from pathlib import Path
import sys


PROJECT = Path(__file__).resolve().parents[1]
ENGINE_SCRIPTS = Path.home() / ".agents" / "skills" / "creative-engine" / "scripts"
if not (ENGINE_SCRIPTS / "engine.py").is_file():
    raise SystemExit("Creative Engine must be installed to run the independent review panel.")
sys.path.insert(0, str(ENGINE_SCRIPTS))

import review_panel
import engine

review_panel.WEIGHTS = {
    "art_direction": 20,
    "typography": 15,
    "composition": 15,
    "photography": 10,
    "motion": 10,
    "responsive": 10,
    "usability_accessibility": 10,
    "technical_performance": 10,
}
review_panel.RUBRIC = PROJECT / "docs" / "review-rubric.md"

if __name__ == "__main__":
    raise SystemExit(engine.cli())
