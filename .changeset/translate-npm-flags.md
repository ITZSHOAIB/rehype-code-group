---
"rehype-code-group": minor
---

Translate npm flags for each package manager in `rehype-code-group/package-managers`. Flags such as `--save-dev`, `-P` and `-O` were copied unchanged, which produced commands that fail or save to the wrong place in pnpm, Yarn or Bun. Install and uninstall commands that cannot be translated, such as `-g` for Yarn or `--legacy-peer-deps`, now report `Unable to translate npm command`. With `diagnostics: "error"`, these commands now fail the build.
