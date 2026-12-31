# rehype-code-group

## 2.2.0

### Minor Changes

- [#190](https://github.com/ITZSHOAIB/rehype-code-group/pull/190) [`3dfa63d`](https://github.com/ITZSHOAIB/rehype-code-group/commit/3dfa63d3c92b9d33906343bc34f38d3317be659a) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Compact groups now work inside a rich group's tab, as the docs say, including groups made by the package-manager plugin. Each group keeps its own tabs, arrow keys and selection, and a vertical group no longer stacks the tabs of groups inside it.
  
  A tab with a missing `:::` is now reported instead of taking in the tab after it.

- [#188](https://github.com/ITZSHOAIB/rehype-code-group/pull/188) [`5d573b6`](https://github.com/ITZSHOAIB/rehype-code-group/commit/5d573b65cf5c70b51c5cd4f9a56e5be1b0680854) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Report every code group the plugin can't read, with the reason, instead of silently leaving raw `:::` text on the page. This covers mistakes such as missing labels, extra attributes after `labels=[…]`, a `code-tab` without a `label`, and a missing closing marker. These messages use the rule `syntax`. With `diagnostics: "error"`, such mistakes now fail the build.
  
  Also fix a crash when a rich group inside a list or quote was never closed.

## 2.1.2

### Patch Changes

- [#185](https://github.com/ITZSHOAIB/rehype-code-group/pull/185) [`59ea4ee`](https://github.com/ITZSHOAIB/rehype-code-group/commit/59ea4ee7705b20eea409d53d07829d4770838bf2) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Allow any compatible version of `@types/hast`, `@types/mdast`, `unified`, `unist-util-visit` and `hast-util-to-string`, so sites can share one copy of each instead of installing a second one.

- [#185](https://github.com/ITZSHOAIB/rehype-code-group/pull/185) [`7c5cec6`](https://github.com/ITZSHOAIB/rehype-code-group/commit/7c5cec62978589dbbd2293eb2137a6c82a1c6811) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Type the options as optional, so `.use(rehypeCodeGroup)` without options passes TypeScript's checks.

## 2.1.1

### Patch Changes

- [#181](https://github.com/ITZSHOAIB/rehype-code-group/pull/181) [`e110a0d`](https://github.com/ITZSHOAIB/rehype-code-group/commit/e110a0da0d653151b1074ef68cf4d17db69680e1) Thanks [@DBrotkatze](https://github.com/DBrotkatze)! - Add a `default` target to every JavaScript entry in `exports`, so loaders that resolve packages without the `import` condition, such as the one Docusaurus uses for its config, can load the package.

## 2.1.0

### Minor Changes

- [#175](https://github.com/ITZSHOAIB/rehype-code-group/pull/175) [`b4d3505`](https://github.com/ITZSHOAIB/rehype-code-group/commit/b4d350597e63e168b9859c7f7b1fce341339fce9) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Translate npm flags for each package manager in `rehype-code-group/package-managers`. Flags such as `--save-dev`, `-P` and `-O` were copied unchanged, which produced commands that fail or save to the wrong place in pnpm, Yarn or Bun. Install and uninstall commands that cannot be translated, such as `-g` for Yarn or `--legacy-peer-deps`, now report `Unable to translate npm command`. With `diagnostics: "error"`, these commands now fail the build.

### Patch Changes

- [#177](https://github.com/ITZSHOAIB/rehype-code-group/pull/177) [`fcf6569`](https://github.com/ITZSHOAIB/rehype-code-group/commit/fcf6569b0dd57403c2a66768d050d3ab644235ad) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Translate npm commands that continue on the next line after a backslash in `rehype-code-group/package-managers`. Flags on the continued lines were copied unchanged.

## 2.0.1

### Patch Changes

- [#167](https://github.com/ITZSHOAIB/rehype-code-group/pull/167) [`b95e5d8`](https://github.com/ITZSHOAIB/rehype-code-group/commit/b95e5d8879e1202dfb6462dfcdbcd6bb709c1a26) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Make theming overrides apply with the default inline assets. The bundled visual rules now have zero specificity, so site CSS wins regardless of load order, and the `--rcg-*` custom properties are read from the group or any ancestor, such as `:root`. Rules that show and hide panels keep their specificity. Vertical groups now move their tabs above the panels on screens narrower than `40rem`.

## 2.0.0

### Major Changes

- [#165](https://github.com/ITZSHOAIB/rehype-code-group/pull/165) [`5b75dc0`](https://github.com/ITZSHOAIB/rehype-code-group/commit/5b75dc02668dc59734b35cf5668e06f3898171e8) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Drop support for Node.js 20, which reached end of life in April 2026. The minimum supported version is now Node.js 22.12.

## 1.1.1

### Patch Changes

- [#162](https://github.com/ITZSHOAIB/rehype-code-group/pull/162) [`b2416ea`](https://github.com/ITZSHOAIB/rehype-code-group/commit/b2416eadbea65c5d86bc90ebf46a080ba01680fb) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Allow `unist-util-visit` 5.2.

## 1.1.0

### Minor Changes

- [#151](https://github.com/ITZSHOAIB/rehype-code-group/pull/151) [`32f1916`](https://github.com/ITZSHOAIB/rehype-code-group/commit/32f1916b4cf4fa050fa58d7dfae562fd1053987c) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Add Sätteri plugins for Astro 7's default Markdown processor. `rehype-code-group/satteri` exports `satteriCodeGroup`, which takes the same options and writes the same HTML as the rehype plugin, and `satteriCodeGroupLabels`, the counterpart of the remark companion for `[label]` fence metadata. Supports `satteri` 0.10.5 to 0.11.x as an optional peer dependency.

## 1.0.2

### Patch Changes

- [#150](https://github.com/ITZSHOAIB/rehype-code-group/pull/150) [`58814f6`](https://github.com/ITZSHOAIB/rehype-code-group/commit/58814f6c408363e12345b0d3656fab7fdfeef9e3) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Accept typographic quotes in code-group labels and rich-group attributes. Hosts that run smartypants before rehype, such as Astro by default, curl `"…"` and `'…'` into `“…”` and `‘…’`, which previously broke quoted values like `label=":package: npm"` or `labels=["npm, classic", pnpm]`.

## 1.0.1

### Patch Changes

- [#132](https://github.com/ITZSHOAIB/rehype-code-group/pull/132) [`9df34f0`](https://github.com/ITZSHOAIB/rehype-code-group/commit/9df34f0bfe4a0b1d3db80b5a050f6661e4c59ede) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Refresh the npm package README to remove the retired playground, link to the npm package page, and clarify the current documentation and Cloudflare Pages setup.

## 1.0.0

### Major Changes

- [#128](https://github.com/ITZSHOAIB/rehype-code-group/pull/128) [`ffd6da5`](https://github.com/ITZSHOAIB/rehype-code-group/commit/ffd6da5854ba0e9a649733baa2aec5bf6709c3fa) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - Add accessible progressive enhancement, rich-content tab syntax, explicit synchronization and persistence, public client and CSS entry points, CSP-safe asset modes, remark syntax helpers, package-manager conversion, configurable label resolution, deterministic IDs, diagnostics, and documented Starlight examples. The default stylesheet now protects tab and panel alignment from host flow margins and follows the page's manual light or dark color scheme. The default emoji resolver contains a small common set; use `fullEmojiResolver` from `rehype-code-group/emoji` for the complete catalog.

## 0.3.1

### Patch Changes

- [#106](https://github.com/ITZSHOAIB/rehype-code-group/pull/106) [`1d362a3`](https://github.com/ITZSHOAIB/rehype-code-group/commit/1d362a353b30f4ff968b248dfa5de884048694e0) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - - Migrate Biome config to v2.4.4 (schema, files.includes, assist.organizeImports)
  - Add `type="button"` to tab buttons for a11y compliance (useButtonType)
  - Fix unused catch variables in scripts and tests
  - Exclude .vscode and test/fixtures from lint

## 0.3.0

### Minor Changes

- [#98](https://github.com/ITZSHOAIB/rehype-code-group/pull/98) [`29e8bdb`](https://github.com/ITZSHOAIB/rehype-code-group/commit/29e8bdb165b459aafd76c188445bbe2c7d7fbf89) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - feat: icon support for labels using node-emoji

## 0.2.4

### Patch Changes

- [#44](https://github.com/ITZSHOAIB/rehype-code-group/pull/44) [`73dbf05`](https://github.com/ITZSHOAIB/rehype-code-group/commit/73dbf059171d058dec38399cd7fab0f553228238) Thanks [@dependabot](https://github.com/apps/dependabot)! - chore(deps-dev): bump typescript from 5.7.3 to 5.8.2

## 0.2.3

### Patch Changes

- [`afd29c9`](https://github.com/ITZSHOAIB/rehype-code-group/commit/afd29c9a5eb3a306ab6aaed79a1e01ccb9ca5889) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - a minor bump

## 0.2.2

### Patch Changes

- [#18](https://github.com/ITZSHOAIB/rehype-code-group/pull/18) [`3f77fe9`](https://github.com/ITZSHOAIB/rehype-code-group/commit/3f77fe9404f0a2a522bca0e4ad682e65f2190da7) Thanks [@Indronil22](https://github.com/Indronil22)! - Fix: code blocks overflowing issue

## 0.2.1

### Patch Changes

- [#13](https://github.com/ITZSHOAIB/rehype-code-group/pull/13) [`f88b774`](https://github.com/ITZSHOAIB/rehype-code-group/commit/f88b774afa66233c580043a0079db0852b676d69) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - feat: enhanced classnames

## 0.2.0

### Minor Changes

- [#10](https://github.com/ITZSHOAIB/rehype-code-group/pull/10) [`cf0c4e2`](https://github.com/ITZSHOAIB/rehype-code-group/commit/cf0c4e2f8d2637992ae91b2447dec44ae3cd535f) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - chore: build process revamped for unminifed dist

## 0.1.3

### Patch Changes

- [`2df1e4a`](https://github.com/ITZSHOAIB/rehype-code-group/commit/2df1e4a34693590c9402566ca2d358ee982db69b) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - feat: enhanced accessibility for tabs

## 0.1.2

### Patch Changes

- [`d743267`](https://github.com/ITZSHOAIB/rehype-code-group/commit/d743267ecfd69e370e1c2575fb800863a095c3af) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - feat: improved accesibility of code group tabs

## 0.1.1

### Patch Changes

- [#5](https://github.com/ITZSHOAIB/rehype-code-group/pull/5) [`b917385`](https://github.com/ITZSHOAIB/rehype-code-group/commit/b9173857ce89d1739b9b64b5ce085475ca6caf41) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - refactor: improved performance with better IDE comments

## 0.1.0

### Minor Changes

- [#3](https://github.com/ITZSHOAIB/rehype-code-group/pull/3) [`f7d4784`](https://github.com/ITZSHOAIB/rehype-code-group/commit/f7d4784bb70028cb123d0591f428b9d77d91e8d9) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - feat: configuration options added for customization

## 0.0.1

### Patch Changes

- [#1](https://github.com/ITZSHOAIB/rehype-code-group/pull/1) [`6d0424d`](https://github.com/ITZSHOAIB/rehype-code-group/commit/6d0424d116f6b71e86765a1d12923f189f656492) Thanks [@ITZSHOAIB](https://github.com/ITZSHOAIB)! - The initial release of the package
