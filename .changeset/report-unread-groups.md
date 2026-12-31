---
"rehype-code-group": minor
---

Report every code group the plugin can't read, with the reason, instead of silently leaving raw `:::` text on the page. This covers mistakes such as missing labels, extra attributes after `labels=[…]`, a `code-tab` without a `label`, and a missing closing marker. These messages use the rule `syntax`. With `diagnostics: "error"`, such mistakes now fail the build.

Also fix a crash when a rich group inside a list or quote was never closed.
