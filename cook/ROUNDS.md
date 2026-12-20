# Design decisions and review

The owner approved up to 240 active minutes, four review rounds, three reviewers per round and no additional spend. The active timer recorded 9,722 seconds, about 162 minutes across both directions. Work stayed on the private project branch. No production changes.

## Initial direction and research

Rounds one and two examined the original physical camera and scroll into services. They covered contrast, cropping, page structure, control positions and ordinary access with motion off. The owner rejected the opening and later rejected the headset study. [The earlier branch state](https://github.com/jlsp124/prestige-group/tree/808c01e11f4cb71658889ff1d514cd3329587ba4) preserves that work. The [service research](research/service-first/README.md) established the useful paths. The later [black glass brief](BRIEF.md) supersedes the opening in that proposal.

## Round three

Three reviewers examined desktop, tablet, phone and motion frames. They found the early Skip intro position too close to the name, the tablet gap loose and the map labels small. The keyboard and history tests needed a stronger check. We separated the skip action, recropped the tablet and keypad, enlarged annotations and gave them room below the map when the font is enlarged. We tested Back and Forward through every step. A static phone globe layer reduced work during the first interaction.

## Round four

Three reviewers examined the changed frames against the same criteria. They requested an earlier reflection, better first-swipe behaviour, a clearer example origin, more substantial waveform endpoints, an opaque open menu header, clearer login help and reduced-motion evidence. We implemented those details, added a wide-screen quote link and reduced the opening type transfer with an outlined identity and a subset for the live name. Further slow-load testing exposed a menu dismissal when media completed after the first tap. Initial page loads now keep the visitor’s choice. A regression test verifies this in both engines. The cold swipe cost is variable and remains a real limit. Photography is illustrative.

The final panel did not reach the stretch target. The source-to-screen comparison and task tests carry more weight than the panel’s numerical estimates. No additional rounds were run. Raw scorecards, third-party screenshots and temporary timing traces stay local. See [individual open Taste checks](audits/r04/taste-gate.md), [visual audit](audits/r04/design-slop.md), [measurement summary](../tests/evidence.md) and [handoff](final-report.md).
