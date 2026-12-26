import type { Code, Parent, Root, RootContent } from "mdast";
import type { Plugin } from "unified";

export type PackageManager = "bun" | "npm" | "pnpm" | "yarn";

export type PackageManagerOptions = {
  diagnostics?: "error" | "silent" | "warn";
  packageManagers?: PackageManager[];
};

type Translator = Exclude<PackageManager, "npm">;

// What each npm flag becomes. An empty string drops the flag because it is
// already the default. A missing manager has no equivalent.
type FlagMap = Record<string, Partial<Record<Translator, string>>>;

const everywhere = (flag: string) => ({ pnpm: flag, yarn: flag, bun: flag });
const optional = { pnpm: "-O", yarn: "-O", bun: "--optional" };
const peer = { pnpm: "--save-peer", yarn: "--peer", bun: "--peer" };
// Yarn 2 and later cannot install globally.
const global = { pnpm: "-g", bun: "-g" };

const installFlags: FlagMap = {
  "-D": everywhere("-D"),
  "--save-dev": everywhere("-D"),
  "-E": everywhere("-E"),
  "--save-exact": everywhere("-E"),
  "-O": optional,
  "--save-optional": optional,
  "--save-peer": peer,
  "-g": global,
  "--global": global,
  "-P": everywhere(""),
  "--save-prod": everywhere(""),
  "-S": everywhere(""),
  "--save": everywhere(""),
};

// Removing a package never needs to know how it was saved.
const removeFlags: FlagMap = Object.fromEntries(
  Object.entries(installFlags).map(([flag, translations]) => [
    flag,
    translations === global ? global : everywhere(""),
  ]),
);

// Splits off a comment or a chained command, ignoring quoted text. A backslash
// at the end of a line counts as a space.
const argumentsPattern =
  /^((?:"[^"]*"|'[^']*'|(?!\s+#|(?:\s|\\\r?\n)*(?:&&|[;|])).)*)(.*)$/s;
const tokenPattern = /((?:\s|\\\r?\n)*)((?:"[^"]*"|'[^']*'|(?!\\\r?\n)\S)+)/g;

const translateArguments = (
  input: string,
  flags: FlagMap,
  manager: Translator,
): string | undefined => {
  const [, args = "", rest = ""] = input.match(argumentsPattern) ?? [];
  let translated = "";
  let hasPackage = false;
  for (const [, space, token] of args.matchAll(tokenPattern)) {
    if (!token.startsWith("-")) {
      hasPackage = true;
      translated += space + token;
      continue;
    }
    const flag = flags[token]?.[manager];
    if (flag === undefined) return undefined;
    if (flag) translated += space + flag;
  }
  return hasPackage ? translated + rest : undefined;
};

// Splits text into lines, keeping an npm command that continues after a
// backslash in one piece. A chained command or a blank line starts a new piece.
const splitCommands = (text: string): string[] => {
  const commands: string[] = [];
  let continues = false;
  for (const line of text.split("\n")) {
    const joins: boolean = continues && line.trim() !== "";
    if (joins) commands[commands.length - 1] += `\n${line}`;
    else commands.push(line);
    continues =
      (joins || /^\s*(?:npm|npx)\s/.test(line)) &&
      /\\\r?$/.test(line) &&
      !line.match(argumentsPattern)?.[2];
  }
  return commands;
};

// Returns undefined when the manager has no equivalent command.
const translateLine = (
  line: string,
  manager: PackageManager,
): string | undefined => {
  if (manager === "npm") return line;
  const command = line.trim();
  if (command === "npm ci") {
    return manager === "yarn"
      ? "yarn install --immutable"
      : `${manager} install --frozen-lockfile`;
  }
  const install = command.match(/^npm\s+(?:install|i)(\s.+)$/s);
  if (install) {
    const args = translateArguments(install[1], installFlags, manager);
    return args && `${manager} add${args}`;
  }
  const remove = command.match(/^npm\s+(?:uninstall|remove|rm)(\s.+)$/s);
  if (remove) {
    const args = translateArguments(remove[1], removeFlags, manager);
    return args && `${manager} remove${args}`;
  }
  const run = command.match(/^npm\s+run\s+(.+)$/s);
  if (run) return `${manager} run ${run[1]}`;
  const executable = command.match(/^npx\s+(.+)$/s);
  if (executable) {
    return manager === "bun"
      ? `bunx ${executable[1]}`
      : `${manager} dlx ${executable[1]}`;
  }
  return undefined;
};

const translateCommand = (command: string, manager: PackageManager): string =>
  splitCommands(command)
    .map((line) => translateLine(line, manager) ?? line)
    .join("\n");

const paragraph = (value: string): RootContent => ({
  type: "paragraph",
  children: [{ type: "text", value }],
});

const transformParent = (
  parent: Parent,
  managers: PackageManager[],
  onUnsupported: (command: string, code: Code) => void,
) => {
  for (let index = 0; index < parent.children.length; index += 1) {
    const child = parent.children[index];
    if (child.type !== "code" || child.meta?.trim() !== "npm2yarn") {
      if ("children" in child) {
        transformParent(child as Parent, managers, onUnsupported);
      }
      continue;
    }

    const code = child as Code;
    for (const line of splitCommands(code.value)) {
      const command = line.trim();
      if (
        /^(?:npm|npx)\s/.test(command) &&
        managers.some(
          (manager) => translateLine(command, manager) === undefined,
        )
      ) {
        onUnsupported(command.replace(/\s*\\\r?\n\s*/g, " "), code);
      }
    }
    parent.children.splice(
      index,
      1,
      paragraph("::: code-group"),
      ...managers.map<Code>((manager) => ({
        type: "code",
        lang: code.lang,
        meta: `[${manager}]`,
        value: translateCommand(code.value, manager),
      })),
      paragraph(":::"),
    );
    index += managers.length + 1;
  }
};

const remarkPackageManagers: Plugin<[PackageManagerOptions?], Root> = (
  options = {},
) => {
  const managers = options.packageManagers ?? ["npm", "pnpm", "yarn", "bun"];
  const diagnostics = options.diagnostics ?? "warn";
  return (tree, file) =>
    transformParent(tree, managers, (command, code) => {
      if (diagnostics === "silent") return;
      const reason = `Unable to translate npm command: "${command}".`;
      if (diagnostics === "error") {
        file.fail(reason, code.position, "rehype-code-group:package-manager");
      } else {
        file.message(
          reason,
          code.position,
          "rehype-code-group:package-manager",
        );
      }
    });
};

export default remarkPackageManagers;
