import { supported } from "./analyze.js";
export async function github(input, progress) {
  const repo = input
    .trim()
    .replace(/^https:\/\/github.com\//, "")
    .replace(/\/$/, "")
    .replace(/\.git$/, "");
  if (!/^[\w-]+\/[\w-][\w.-]*$/.test(repo)) throw Error("Use dono/repositório");
  const get = async (url) => {
    const r = await fetch(url, {
      credentials: "omit",
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok)
      throw Error(
        "GitHub HTTP " + r.status + " · confira nome e limite da API",
      );
    return r;
  };
  const { tree, truncated } = await (
    await get(
      "https://api.github.com/repos/" + repo + "/git/trees/HEAD?recursive=1",
    )
  ).json();
  const available = tree.filter(
    (f) => f.type === "blob" && f.size <= 150000 && supported(f.path),
  );
  const queue = available.slice(0, 100);
  const files = [];
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (queue.length) {
        const { path } = queue.shift();
        const result = await get(
          "https://raw.githubusercontent.com/" +
            repo +
            "/HEAD/" +
            path.split("/").map(encodeURIComponent).join("/"),
        );
        files.push([path, await result.text()]);
        progress(files.length);
      }
    }),
  );
  return [repo, files, truncated || available.length > 100];
}
