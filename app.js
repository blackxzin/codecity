import { createIcons, Blocks, FolderOpen, Scan, Play } from "lucide";
import { city } from "./city.js";
import { supported, analyze } from "./analyze.js";
import { github } from "./github.js";
import { checkout } from "./ui/checkout.js";
createIcons({ icons: { Blocks, FolderOpen, Scan, Play } });
const $ = (id) => document.getElementById(id);
const dialog = document.querySelector("dialog");
const map = city($("map"), select);
let nodes = [],
  events = [],
  index = 0,
  timer,
  running = false,
  selected;
function button(root, path) {
  const b = document.createElement("button");
  b.textContent = b.title = path;
  b.onclick = () => select(path, true);
  root.append(b);
  return b;
}
function list() {
  $("list").replaceChildren();
  for (const n of nodes.filter((n) =>
    n.path.toLowerCase().includes($("search").value.toLowerCase()),
  )) {
    const b = button($("list"), n.path);
    b.style.setProperty("--color", n.color);
    b.classList.toggle("on", n.path === selected);
  }
}
function select(path, center = false) {
  if (running) return;
  stop();
  selected = path;
  map.highlight(path, [], false, center);
  $("mode").textContent = "ESTÁTICO";
  const panel = $("detail");
  panel.hidden = !path;
  list();
  if (!path) return;
  const node = nodes.find((n) => n.path === path);
  panel.replaceChildren();
  const close = button(panel, "× Fechar");
  close.onclick = () => select();
  panel.append(path + " · " + node.lines + " linhas");
  for (const [name, links] of [
    ["Importa", node.links],
    [
      "Usado por",
      nodes.filter((n) => n.links.includes(path)).map((n) => n.path),
    ],
  ]) {
    const p = document.createElement("p");
    p.textContent = name + " (" + links.length + ")";
    panel.append(p);
    links.forEach((link) => button(panel, link));
  }
}
function load(name, files, partial = false, demo = false) {
  if (!files.length) throw Error("Nenhum arquivo compatível");
  nodes = analyze(files.sort(([a], [b]) => a.localeCompare(b)));
  map.load(nodes);
  $("name").textContent = name + (partial ? " · parcial" : "");
  $("stats").textContent =
    nodes.length +
    " módulos · " +
    nodes.reduce((s, n) => s + n.links.length, 0) +
    " dependências";
  $("search").value = "";
  events = [];
  index = 0;
  select();
  sync();
  for (const id of ["run", "failLabel", "timeline"]) $(id).hidden = !demo;
  $("title").textContent = demo ? "Checkout" : "Análise estática";
  $("status").textContent = demo
    ? "Pronto para executar"
    : "Sem instrumentação · altura indica linhas de código";
  $("status").style.color = "";
  dialog.close();
}
function sync() {
  $("range").max = Math.max(0, events.length - 1);
  $("range").value = index;
  $("count").textContent =
    (events.length ? index + 1 : 0) + " / " + events.length;
  for (const id of ["back", "next", "range", "replay"])
    $(id).disabled = running || !events.length;
  $("back").disabled ||= index === 0;
  $("next").disabled ||= index === events.length - 1;
  for (const id of ["run", "open", "fail"]) $(id).disabled = running;
}
function show(i) {
  index = i;
  const [path, msg, bad, time] = events[i];
  selected = path;
  list();
  $("detail").hidden = true;
  $("mode").textContent = running ? "● AO VIVO" : "REPLAY";
  $("status").textContent = path + " · " + msg + " · " + time + " ms";
  $("status").style.color = bad ? "#ff818b" : "";
  map.highlight(
    path,
    events.slice(0, i + 1).map((e) => e[0]),
    bad,
  );
  sync();
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("replay").textContent = "Replay";
}
$("run").onclick = async () => {
  stop();
  map.reset();
  events = [];
  running = true;
  const start = performance.now();
  try {
    await checkout($("fail").checked, (path, msg, bad = false) => {
      events.push([path, msg, bad, Math.round(performance.now() - start)]);
      show(events.length - 1);
    });
    $("mode").textContent = events.at(-1)[2] ? "ERRO" : "CONCLUÍDO";
  } catch (err) {
    $("status").textContent = err.message;
    $("mode").textContent = "INTERROMPIDO";
  } finally {
    running = false;
    sync();
  }
};
$("range").oninput = () => {
  stop();
  show(+$("range").value);
};
$("back").onclick = () => {
  stop();
  show(index - 1);
};
$("next").onclick = () => {
  stop();
  show(index + 1);
};
$("replay").onclick = () => {
  if (timer) return stop();
  if (events.length === 1) return show(0);
  show(index === events.length - 1 ? 0 : index);
  $("replay").textContent = "Pausar";
  timer = setInterval(() => {
    show(index + 1);
    if (index === events.length - 1) stop();
  }, 800);
};
$("search").oninput = list;
$("open").onclick = () => {
  $("notice").textContent = "";
  dialog.showModal();
};
$("local").onclick = () => $("files").click();
async function read(fn) {
  $("notice").textContent = "Carregando…";
  for (const b of dialog.querySelectorAll("button")) b.disabled = true;
  dialog.oncancel = (e) => e.preventDefault();
  try {
    load(...(await fn()));
  } catch (err) {
    $("notice").textContent = err.message;
  } finally {
    dialog.oncancel = null;
    for (const b of dialog.querySelectorAll("button")) b.disabled = false;
  }
}
$("files").onchange = () =>
  read(async () => {
    const files = [...$("files").files].filter(
      (f) => supported(f.webkitRelativePath) && f.size <= 150000,
    );
    $("files").value = "";
    return [
      files[0]?.webkitRelativePath.split("/")[0],
      await Promise.all(
        files
          .slice(0, 100)
          .map(async (f) => [
            f.webkitRelativePath.split("/").slice(1).join("/"),
            await f.text(),
          ]),
      ),
      files.length > 100,
    ];
  });
$("fetchRepo").onclick = () =>
  read(() =>
    github(
      $("repo").value,
      (n) => ($("notice").textContent = n + " arquivos lidos"),
    ),
  );
$("plus").onclick = () => map.zoom(1.25);
$("minus").onclick = () => map.zoom(0.8);
$("reset").onclick = map.reset;
$("demo").onclick = () =>
  read(async () => [
    "CodeCity / demo",
    await (await fetch("/demo")).json(),
    false,
    true,
  ]);
$("demo").onclick();
