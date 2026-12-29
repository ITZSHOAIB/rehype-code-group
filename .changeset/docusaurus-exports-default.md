---
"rehype-code-group": patch
---

Add a `default` target to every JavaScript entry in `exports`, so loaders that resolve packages without the `import` condition, such as the one Docusaurus uses for its config, can load the package.
