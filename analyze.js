export const supported = (p) =>
  !/(^|\/)(\.|node_modules\/|dist\/|build\/|vendor\/|target\/)|\.min\./.test(
    p,
  ) && /\.(?:[cm]?js|jsx|tsx?|py)$/.test(p);
function normalize(path) {
  const parts = [];
  for (const item of path.split("/")) {
    if (item === "..") parts.pop();
    else if (item && item !== ".") parts.push(item);
  }
  return parts.join("/");
}
export function analyze(files) {
  const map = new Map(files);
  return files.map(([path, code]) => {
    const dir = path.slice(0, path.lastIndexOf("/") + 1);
    const links = new Set();
    const py = path.endsWith(".py");
    const pattern = py
      ? /^\s*(?:from|import)\s+([.\w]+)/gm
      : /(?:\bfrom\s*|\bimport\s*\(?\s*|\brequire\s*\(\s*)['"](\.[^'"]+)['"]/g;
    for (const [, spec] of code.matchAll(pattern)) {
      const dots = spec.match(/^\.+/)?.[0].length || 0;
      const base = normalize(
        py
          ? (dots ? dir + "../".repeat(dots - 1) : "") +
              spec.slice(dots).replaceAll(".", "/")
          : dir + spec,
      );
      const target = (
        py
          ? [".py", "/__init__.py"]
          : [
              "",
              ".ts",
              ".tsx",
              ".js",
              ".jsx",
              ".mjs",
              ".cjs",
              ...["ts", "tsx", "js", "jsx"].map((ext) => "/index." + ext),
            ]
      )
        .map((ext) => base + ext)
        .find((p) => map.has(p));
      if (target && target !== path) links.add(target);
    }
    return {
      path,
      group: dir.split("/")[0] || "raiz",
      lines: code.trimEnd().split("\n").length,
      links: [...links],
    };
  });
}
