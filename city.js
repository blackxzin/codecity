import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
export const colors = [
  "#48e3c1",
  "#9d94ff",
  "#ffad66",
  "#60bcff",
  "#f682bf",
  "#dddb77",
];
export function city(root, select) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  root.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1500);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.maxPolarAngle = 1.46;
  controls.minZoom = 0.35;
  controls.maxZoom = 12;
  const ray = new T.Raycaster(),
    cube = new T.BoxGeometry();
  let buildings = [],
    roads = [],
    labels = [],
    size = 18,
    start,
    focus,
    route = [],
    error = false,
    dirty = true;
  const add = (geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };
  const paint = (color) => new T.MeshBasicMaterial({ color });
  function box(x, y, z, w, h, d, color) {
    const mesh = add(cube, paint(color), x, y, z);
    mesh.scale.set(w, h, d);
    return mesh;
  }
  function facade(color, h, seed, shade) {
    const c = document.createElement("canvas");
    c.width = 160;
    c.height = 32 * Math.round(h * 3);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#101b30";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = color;
    for (let y = 0; y < c.height; y += 32) {
      ctx.globalAlpha = 0.25;
      ctx.fillRect(0, y, 160, 2);
      for (let x = 7; x < 155; x += 19) {
        ctx.globalAlpha = Math.sin(x * 117 + y * 2 + seed) > 0.45 ? 0.86 : 0.18;
        ctx.fillRect(x, y + 6, 14, 19);
      }
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    return new T.MeshBasicMaterial({ map, color: shade });
  }
  function resize() {
    const w = root.clientWidth,
      h = root.clientHeight,
      half = size / 2;
    camera.top = half;
    camera.bottom = -half;
    camera.left = (-half * w) / h;
    camera.right = -camera.left;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    dirty = true;
  }
  new ResizeObserver(resize).observe(root);
  function reset() {
    camera.position.set(18, 20, 25);
    controls.target.set(0, 2.6, 0);
    camera.zoom = 1;
    controls.update();
    resize();
  }
  function load(nodes) {
    scene.traverse((o) => {
      if (o.geometry && o.geometry !== cube) o.geometry.dispose();
      for (const m of [o.material].flat()) {
        m?.map?.dispose();
        m?.dispose();
      }
    });
    scene.clear();
    arcs = [];
    labels.forEach((l) => l.remove());
    labels = [];
    roads = [];
    route = [];
    focus = null;
    const cols = Math.ceil(Math.sqrt(nodes.length)),
      rows = Math.ceil(nodes.length / cols);
    size = Math.max(
      12,
      cols * 4.35,
      (cols * 6 * root.clientHeight) / root.clientWidth,
    );
    const grid = new T.GridHelper(240, 160, 0x24374c, 0x203348);
    grid.material.transparent = true;
    grid.material.opacity = 0.48;
    scene.add(grid);
    const groups = [...new Set(nodes.map((n) => n.group))];
    buildings = nodes.map((n, i) => {
      const x = ((i % cols) - (cols - 1) / 2) * 4,
        z = (Math.floor(i / cols) - (rows - 1) / 2) * 4;
      const color = (n.color = colors[groups.indexOf(n.group) % colors.length]);
      const h = 0.68 + Math.min(5.4, Math.sqrt(n.lines) * 0.32);
      box(x, 0.08, z, 3.65, 0.16, 3.65, "#253950");
      box(x, 0.17, z, 3.56, 0.06, 3.56, "#142338");
      box(x, 0.28, z, 2.48, 0.16, 2.48, "#30435b");
      box(x, 0.38, z, 2.23, 0.06, 2.23, color);
      const a = facade(color, h, i, 0xaaaaaa),
        b = facade(color, h, i, 0xffffff);
      const tower = add(cube, [a, a, paint(color), a, b, b], x, 0.4 + h / 2, z);
      tower.scale.set(2, h, 2);
      tower.userData.path = n.path;
      box(x, h + 0.42, z, 2.06, 0.08, 2.06, color);
      box(x, h + 0.47, z, 1.86, 0.04, 1.86, "#203349");
      box(x - 0.25, h + 0.61, z, 0.92, 0.26, 1.2, "#40546b");
      box(x - 0.25, h + 0.76, z, 0.92, 0.04, 1.2, color);
      if (i % 3 === 0) {
        box(x + 0.64, h + 0.94, z + 0.6, 0.045, 1, 0.045, "#accad7");
        box(x + 0.64, h + 1.45, z + 0.6, 0.1, 0.1, 0.1, color);
      }
      const label = document.createElement("button");
      label.textContent = n.path.split("/").pop();
      label.className = "tag";
      label.onclick = () => select(n.path);
      root.append(label);
      labels.push(label);
      return {
        tower,
        n,
        x,
        z,
        h,
        label,
        ring: box(x, 0.22, z, 3.3, 0.03, 3.3, color),
      };
    });
    for (const a of buildings)
      for (const path of a.n.links) {
        const b = buildings.find((o) => o.n.path === path);
        const line = new T.CurvePath();
        const points = [
          [a.x, a.z],
          [a.x + 1.65, a.z],
          [a.x + 1.65, b.z + 1.65],
          [b.x, b.z + 1.65],
          [b.x, b.z],
        ].map(([x, z]) => new T.Vector3(x, 0.24, z));
        points
          .slice(1)
          .forEach((p, i) => line.add(new T.LineCurve3(points[i], p)));
        if (roads.length < 600)
          roads.push({
            a: a.n.path,
            b: path,
            line,
            mesh: add(new T.TubeGeometry(line, 48, 0.055, 5), paint(a.n.color)),
          });
      }
    reset();
  }
  const dot = () => add(new T.SphereGeometry(0.16, 12, 10), paint("#ffffff"));
  let pulse,
    arcs = [];
  function highlight(path, trail = [], bad = false, center = false) {
    focus = path;
    route = trail;
    error = bad;
    dirty = true;
    if (!pulse?.parent) pulse = dot();
    pulse.visible = false;
    for (const arc of arcs) {
      scene.remove(arc);
      arc.geometry.dispose();
      arc.material.dispose();
    }
    arcs = [];
    const positions = [...new Set(trail)].map((name) => {
      const { x, z, h } = buildings.find((b) => b.n.path === name);
      return new T.Vector3(x, h + 1, z);
    });
    for (let i = 1; i < positions.length; i++) {
      const from = positions[i - 1],
        to = positions[i];
      const mid = from.clone().lerp(to, 0.5);
      mid.y = Math.max(from.y, to.y) + 2;
      const curve = new T.QuadraticBezierCurve3(from, mid, to);
      arcs.push(add(new T.TubeGeometry(curve, 40, 0.048, 6), paint("#fff68a")));
      pulse.userData.curve = curve;
      pulse.visible = trail.at(-1) !== trail.at(-2);
    }
    for (const { n, ring, x, z, h } of buildings) {
      ring.visible = n.path === path || trail.includes(n.path);
      ring.material.color.set(
        n.path === path ? (bad ? "#ff546a" : "#e5ffff") : n.color,
      );
      if (center && n.path === path) {
        const target = new T.Vector3(x, h / 2, z);
        camera.position.add(target.clone().sub(controls.target));
        controls.target.copy(target);
        camera.zoom = Math.max(1, size / 12);
        controls.update();
        resize();
      }
    }
    for (const r of roads) {
      const active = trail.some((p, i) => p === r.b && trail[i - 1] === r.a);
      r.mesh.material.color.set(
        active
          ? "#f9ff95"
          : path && path !== r.a && path !== r.b
            ? "#34465b"
            : buildings.find((o) => o.n.path === r.a).n.color,
      );
      r.mesh.position.y = active ? 0.06 : 0;
    }
  }
  function pick(e) {
    const rect = root.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
        y: 1 - ((e.clientY - rect.top) / rect.height) * 2,
      },
      camera,
    );
    return ray.intersectObjects(buildings.map((b) => b.tower))[0]?.object
      .userData.path;
  }
  const canvas = renderer.domElement;
  canvas.onpointerdown = (e) => (start = [e.clientX, e.clientY]);
  canvas.onpointermove = (e) =>
    (canvas.style.cursor = pick(e) ? "pointer" : "grab");
  canvas.onclick = (e) => {
    if (start && Math.hypot(start[0] - e.clientX, start[1] - e.clientY) < 5)
      select(pick(e));
  };
  controls.addEventListener("change", () => (dirty = true));
  renderer.setAnimationLoop((t) => {
    if (!dirty && !pulse?.visible) return;
    if (pulse?.visible) {
      pulse.position.copy(pulse.userData.curve.getPoint((t % 550) / 550));
    }
    renderer.render(scene, camera);
    if (dirty) {
      const used = [];
      for (const { label, x, z, h, n } of [...buildings].sort(
        (a, b) => Number(b.n.path === focus) - Number(a.n.path === focus),
      )) {
        const p = new T.Vector3(x, h + 1.2, z).project(camera);
        const left = ((1 + p.x) * root.clientWidth) / 2,
          top = ((1 - p.y) * root.clientHeight) / 2;
        label.hidden =
          n.path !== focus &&
          ((buildings.length > 25 && camera.zoom < 2) ||
            used.some(
              ([l, t]) => Math.abs(l - left) < 104 && Math.abs(t - top) < 27,
            ));
        if (!label.hidden) used.push([left, top]);
        Object.assign(label.style, {
          left: left + "px",
          top: top + "px",
          color: n.path === focus ? (error ? "#ff7882" : "white") : n.color,
        });
        label.classList.toggle("selected", n.path === focus);
      }
    }
    dirty = false;
  });
  return {
    load,
    highlight,
    reset,
    zoom: (k) => {
      camera.zoom = T.MathUtils.clamp(camera.zoom * k, 0.35, 12);
      resize();
    },
  };
}
