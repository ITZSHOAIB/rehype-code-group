import type { Code, Root } from "mdast";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, test } from "vitest";
import remarkPackageManagers, {
  type PackageManagerOptions,
} from "../src/package-managers.js";

const convert = async (command: string, options?: PackageManagerOptions) => {
  let tree: Root = { type: "root", children: [] };
  const file = await unified()
    .use(remarkParse)
    .use(remarkPackageManagers, options ?? {})
    .use(function captureTree() {
      this.compiler = (node) => {
        tree = node as Root;
        return "";
      };
    })
    .process(`\`\`\`sh npm2yarn\n${command}\n\`\`\``);
  const tabs = Object.fromEntries(
    tree.children
      .filter((node): node is Code => node.type === "code")
      .map((node) => [node.meta?.slice(1, -1), node.value]),
  );
  return { tabs, warnings: file.messages.map((message) => message.reason) };
};

const warning = (command: string) =>
  `Unable to translate npm command: "${command}".`;

describe("install flags", () => {
  test.each([
    ["-D", "-D", "-D", "-D"],
    ["--save-dev", "-D", "-D", "-D"],
    ["-E", "-E", "-E", "-E"],
    ["--save-exact", "-E", "-E", "-E"],
    ["-O", "-O", "-O", "--optional"],
    ["--save-optional", "-O", "-O", "--optional"],
    ["--save-peer", "--save-peer", "--peer", "--peer"],
  ])("translates %s for each manager", async (flag, pnpm, yarn, bun) => {
    const before = `npm install ${flag} react`;
    expect(await convert(before)).toEqual({
      tabs: {
        npm: before,
        pnpm: `pnpm add ${pnpm} react`,
        yarn: `yarn add ${yarn} react`,
        bun: `bun add ${bun} react`,
      },
      warnings: [],
    });
    const after = await convert(`npm i react ${flag}`);
    expect(after.tabs.yarn).toBe(`yarn add react ${yarn}`);
    expect(after.tabs.bun).toBe(`bun add react ${bun}`);
  });

  test.each(["-P", "--save-prod", "-S", "--save"])(
    "drops %s, which is the default",
    async (flag) => {
      const { tabs, warnings } = await convert(`npm i ${flag} react`);
      expect(tabs).toEqual({
        npm: `npm i ${flag} react`,
        pnpm: "pnpm add react",
        yarn: "yarn add react",
        bun: "bun add react",
      });
      expect(warnings).toEqual([]);
    },
  );

  test("translates several flags on one command", async () => {
    const { tabs } = await convert("npm i --save-dev --save-exact a b");
    expect(tabs.yarn).toBe("yarn add -D -E a b");
  });
});

describe("global flags", () => {
  test.each(["-g", "--global"])(
    "keeps the npm command for Yarn and warns once for %s",
    async (flag) => {
      for (const [npm, verb] of [
        ["install", "add"],
        ["uninstall", "remove"],
      ]) {
        const command = `npm ${npm} ${flag} typescript`;
        expect(await convert(command)).toEqual({
          tabs: {
            npm: command,
            pnpm: `pnpm ${verb} -g typescript`,
            yarn: command,
            bun: `bun ${verb} -g typescript`,
          },
          warnings: [warning(command)],
        });
      }
    },
  );

  test("only checks the selected managers", async () => {
    const { warnings } = await convert("npm i -g typescript", {
      packageManagers: ["npm", "pnpm", "bun"],
    });
    expect(warnings).toEqual([]);
  });
});

describe("removal flags", () => {
  test.each(["uninstall", "remove", "rm"])(
    "drops save flags from npm %s",
    async (verb) => {
      for (const flag of ["-D", "--save-dev", "-S", "--save", "-O", "-P"]) {
        const { tabs, warnings } = await convert(`npm ${verb} ${flag} lodash`);
        expect(tabs.pnpm).toBe("pnpm remove lodash");
        expect(tabs.yarn).toBe("yarn remove lodash");
        expect(tabs.bun).toBe("bun remove lodash");
        expect(warnings).toEqual([]);
      }
    },
  );
});

describe("commands it cannot translate", () => {
  test.each([
    "npm install --no-save react",
    "npm install --legacy-peer-deps react",
    "npm install --registry https://example.com react",
    "npm uninstall --no-save react",
    "npm install -g",
    "npm install --save-dev",
    "npm install --legacy-peer-deps",
    "npm install # everything",
    "npm install && npm run build",
  ])("keeps %s in every tab and warns once", async (command) => {
    expect(await convert(command)).toEqual({
      tabs: { npm: command, pnpm: command, yarn: command, bun: command },
      warnings: [warning(command)],
    });
  });

  test("diagnostics applies to flags", async () => {
    const command = "npm i -g typescript";
    await expect(convert(command, { diagnostics: "error" })).rejects.toThrow(
      warning(command),
    );
    const silent = await convert(command, { diagnostics: "silent" });
    expect(silent.warnings).toEqual([]);
  });
});

describe("text that is not an npm flag", () => {
  test.each([
    ["npm i react && tsc --init", "yarn add react && tsc --init"],
    ["npm i -D vite; vite --host", "yarn add -D vite; vite --host"],
    ["npm i react # not --save-dev", "yarn add react # not --save-dev"],
    ['npm i "react@^18 || ^19" -P', 'yarn add "react@^18 || ^19"'],
    ["npm i user/repo#main --save-dev", "yarn add user/repo#main -D"],
    ["npm run build -- --save-dev", "yarn run build -- --save-dev"],
    ["npx tool --save-dev", "yarn dlx tool --save-dev"],
  ])("converts %s", async (command, yarn) => {
    const { tabs, warnings } = await convert(command);
    expect(tabs.yarn).toBe(yarn);
    expect(warnings).toEqual([]);
  });
});

describe("commands continued with a backslash", () => {
  test.each([
    [
      "npm install \\\n  --save-dev vitest",
      "yarn add \\\n  -D vitest",
      "bun add \\\n  -D vitest",
    ],
    [
      "npm i -O \\\n  fsevents \\\n  chokidar",
      "yarn add -O \\\n  fsevents \\\n  chokidar",
      "bun add --optional \\\n  fsevents \\\n  chokidar",
    ],
    ["npm i react \\\n  --save", "yarn add react", "bun add react"],
    ["npm i react\\\n  -P", "yarn add react", "bun add react"],
    [
      "npm i --save-dev vite \\\n  && vite --host",
      "yarn add -D vite \\\n  && vite --host",
      "bun add -D vite \\\n  && vite --host",
    ],
    [
      "npm i -D vite && \\\nnpm run build",
      "yarn add -D vite && \\\nyarn run build",
      "bun add -D vite && \\\nbun run build",
    ],
    [
      "cd app && \\\nnpm i --save-dev vite",
      "cd app && \\\nyarn add -D vite",
      "cd app && \\\nbun add -D vite",
    ],
    [
      "npx tool \\\n  --save-dev\nnpm ci",
      "yarn dlx tool \\\n  --save-dev\nyarn install --immutable",
      "bunx tool \\\n  --save-dev\nbun install --frozen-lockfile",
    ],
    [
      "npm i -D vite \\\n\nnpm run dev",
      "yarn add -D vite \\\n\nyarn run dev",
      "bun add -D vite \\\n\nbun run dev",
    ],
    [
      "npm i vite # note \\\nnpm run dev",
      "yarn add vite # note \\\nyarn run dev",
      "bun add vite # note \\\nbun run dev",
    ],
  ])("converts %j", async (command, yarn, bun) => {
    const { tabs, warnings } = await convert(command);
    expect(tabs).toMatchObject({ npm: command, yarn, bun });
    expect(warnings).toEqual([]);
  });

  test("converts Windows line endings", async () => {
    const { tabs } = await convert("npm install \\\r\n  --save-dev vitest");
    expect(tabs.yarn).toMatch(/^yarn add \\\r?\n {2}-D vitest$/);
  });

  test("keeps the whole command and warns once on one line", async () => {
    const command = "npm install \\\n  --legacy-peer-deps \\\n  react";
    expect(await convert(command)).toEqual({
      tabs: { npm: command, pnpm: command, yarn: command, bun: command },
      warnings: [warning("npm install --legacy-peer-deps react")],
    });
  });
});
