function pointer(stage, move, scale) {
  let start,
    points = new Map(),
    dist = 0,
    moved = false;
  stage.onpointerdown = (e) => {
    points.set(e.pointerId, e);
    start = e;
    moved = false;
    dist = 0;
  };
  stage.onpointermove = (e) => {
    if (!points.has(e.pointerId)) return;
    points.set(e.pointerId, e);
    if (points.size === 2) {
      let [a, b] = points.values(),
        d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (dist) scale(d / dist);
      dist = d;
      moved = true;
      return;
    }
    if (!start) return;
    let dx = e.clientX - start.clientX,
      dy = e.clientY - start.clientY;
    if (moved || Math.abs(dx) + Math.abs(dy) > 4) {
      moved = true;
      stage.setPointerCapture(e.pointerId);
      move(dx, dy);
      start = e;
      tip.hidden = true;
    }
  };
  stage.onpointerup = stage.onpointercancel = (e) => {
    points.delete(e.pointerId);
    start = null;
  };
  stage.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
  stage.onwheel = (e) => {
    e.preventDefault();
    scale(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY);
  };
}
function zoom(f, x, y) {
  const r = $(".stage").getBoundingClientRect(),
    old = z;
  z = f ? Math.min(page === 3 ? 70 : 15, Math.max(0.25, z * f)) : 1;
  if (!f) tx = ty = 0;
  else {
    let a = x == null ? 0 : x - r.x - r.width / 2,
      b = y == null ? 0 : y - r.y - r.height / 2;
    tx = a + ((tx - a) * z) / old;
    ty = b + ((ty - b) * z) / old;
  }
  zoomRender();
}
function space(left, bar, legend = "", hint = "Drag to pan, scroll to zoom") {
  main.innerHTML =
    '<div class="stage"></div><div class="bar">' +
    bar +
    "</div>" +
    legend +
    '<div class="tools">' +
    left +
    '<span class="small hint">' +
    hint +
    '</span><div class="group">' +
    ib("zoom(.8)", "minus", "Zoom out") +
    btn("zoom(0)", "100%", "mono zoom", "Reset zoom") +
    ib("zoom(1.25)", "plus", "Zoom in") +
    '<i class="divider"></i>' +
    ib("zoom(0)", "scan", "Fit view") +
    "</div></div>";
  pointer(
    $(".stage"),
    (a, b) => {
      tx += a;
      ty += b;
      zoomRender();
    },
    zoom,
  );
}
function hover(e, id, status) {
  tip.innerHTML =
    "<strong>" +
    esc(name(id)) +
    "</strong><br>" +
    esc(dates(id)) +
    " " +
    (status ? "<br>Parent link " + tag(status) : "");
  tip.hidden = false;
  tip.style.left =
    Math.max(6, Math.min(innerWidth - tip.offsetWidth - 8, e.clientX + 13)) +
    "px";
  tip.style.top =
    Math.min(innerHeight - tip.offsetHeight - 8, e.clientY + 16) + "px";
}
function hierarchy(
  id,
  dep = 0,
  status = "",
  path = [],
  depth = limit,
  key = "r",
) {
  const children =
    dep + 1 < depth
      ? parents(id)
          .filter(([pid]) => pid !== id && !path.includes(pid))
          .map(([pid, s], i) =>
            hierarchy(pid, dep + 1, s, [...path, id], depth, key + i),
          )
      : [];
  return {
    id,
    status,
    dep,
    children,
    key,
    depth: 1 + Math.max(0, ...children.map((c) => c.depth)),
    mass: children.length ? children.reduce((s, c) => s + c.mass, 0) : 1,
  };
}
let fanDepth = 11;
function treeLayout(value) {
  if (!layout) {
    fanDepth = limit;
    limit = Math.min(limit, main.clientWidth <= 720 ? 3 : 4);
  } else limit = fanDepth;
  layout = Number(value);
  go(0);
}
function tree() {
  if (!root) {
    main.innerHTML =
      '<div class="content">' +
      heading(
        "Family tree",
        "Start with one person, or open an existing JSON archive.",
        '<div class="row wrap">' +
          btn("edit('people')", "Add person", "primary") +
          btn("document.getElementById('input').click()", "Open JSON", "border") +
          "</div>",
      ) +
      "</div>";
    return;
  }

  const n = hierarchy(root),
    max = treeDepth(root),
    W = main.clientWidth || 1100,
    H = main.clientHeight || 650,
    small = W <= 720,
    labels = n.children.flatMap((c) => (c.children.length ? c.children : [c])),
    sw = (u) => Number((u.key[1] || 0) % 2) * 2 + Number((u.key[2] || 0) % 2),
    branches = labels
      .map((a) =>
        btn(
          "treeBranch('" + a.key + "')",
          '<i class="sw" style="background:' +
            colors[sw(a)] +
            '"></i>' +
            esc(short(a.id).split(" ").at(-1)),
          "branch-" + a.key,
          "Focus " + name(a.id),
        ),
      )
      .join(""),
    choices = Array.from({ length: max - 1 }, (_, i) =>
      opt(max - i, max - i + (small ? " gen" : " generations"), n.depth),
    ).join("");
  space(
    max > 1
      ? '<div class="group">' +
          icon("layers") +
          '<select aria-label="Generations" onchange="limit=+this.value;go(0)">' +
          choices +
          '</select><i class="divider"></i>' +
          icon(layout ? "network" : "chart-pie") +
          '<select aria-label="Chart" onchange="treeLayout(this.value)">' +
          opt(0, "Fan chart", layout) +
          opt(1, "Pedigree", layout) +
          "</select></div>"
      : btn("person('" + root + "',1)", icon("users") + "Family", "border"),
    (root !== archive.people[0]?.id
      ? ib("home()", "house", "Return to first person")
      : "") +
      btn(
        "person('" + root + "')",
        avatar(root) +
          "<span>" +
          esc(name(root)) +
          "</span>" +
          icon("chevron-right"),
        "focus-person",
      ) +
      (archive.demo
        ? btn("resetBlank()", "Start blank", "border", "Clear starter example")
        : ""),
    '<div class="legend">' + branches + "</div>",
    "",
  );
  const stage = $(".stage"),
    nodes = new Map(),
    edges = [],
    cells = [],
    boxes = [],
    steps = [0, 147, 135, 118, 92, 84, 78, 73, 68, 65, 62],
    top = small ? 106 : 28,
    bottom = small && W < 405 ? 108 : 72,
    rad = (a) => (a * Math.PI) / 180,
    pt = (a, r) => [r * Math.sin(rad(a)), -r * Math.cos(rad(a))],
    xy = (a, r) => pt(a, r).join(" "),
    wedge = (a, b, r, t) =>
      "M" +
      xy(a, r) +
      "L" +
      xy(a, t) +
      "A" +
      t +
      " " +
      t +
      " 0 " +
      (b - a > 180 ? 1 : 0) +
      " 1 " +
      xy(b, t) +
      "L" +
      xy(b, r) +
      "A" +
      r +
      " " +
      r +
      " 0 " +
      (b - a > 180 ? 1 : 0) +
      " 0 " +
      xy(a, r) +
      "Z";
  stage.classList.add("tree-stage");
  function label(id) {
    let w = short(id).trim().split(/\s+/);
    return w.length > 2 ? w[0] + " " + w.at(-1) : w.join(" ");
  }
  function cell(u, shape, points, x, y, options = {}) {
    nodes.set(u.key, { ...u, x, y, points, ...options });
    boxes.push(...points);
    cells.push(
      '<g class="cell" data-key="' +
        u.key +
        '" tabindex="' +
        (u.dep ? -1 : 0) +
        '" role="button" aria-label="' +
        esc([name(u.id), dates(u.id), u.status].filter(Boolean).join(", ")) +
        '" onclick="person(\'' +
        u.id +
        "')\">" +
        shape +
        '<g class="letters" transform="translate(' +
        x +
        " " +
        y +
        ") rotate(" +
        (options.rot || 0) +
        ')"></g></g>',
    );
  }
  function draw(u, a, b, r) {
    const w = steps[u.dep] ?? 58,
      t = r + w,
      m = (a + b) / 2;
    if (u.dep) {
      const c = colors[sw(u)],
        arc = rad(b - a) * (r + w * 0.45),
        rot = m + (m < 0 ? 90 : -90),
        tint =
          [0, 0.03, 0.105, 0.17, 0.27, 0.39, 0.57, 0.62, 0.66, 0.71, 0.76][
            u.dep
          ] ?? 0.78,
        fill =
          "rgb(" +
          c
            .slice(1)
            .match(/../g)
            .map((v, i) =>
              Math.round(parseInt(v, 16) * (1 - tint) + [16, 18, 26][i] * tint),
            )
            .join(",") +
          ")",
        points = [
          a,
          b,
          m,
          ...[-90, 0, 90].filter((f) => f > a && f < b),
        ].flatMap((k) => [pt(k, t), pt(k, r)]);
      cell(
        u,
        '<path d="' +
          wedge(a, b, r, t) +
          '" fill="' +
          fill +
          '" stroke="#0a0c12" stroke-width="2.1"/>',
        points,
        ...pt(m, r + w * 0.5),
        { rot, w, arc },
      );
    }
    let v = a,
      weights = u.children.map((c) =>
        Math.pow(c.mass, u.dep === 0 ? 0.34 : u.dep === 1 ? 0.56 : 0.91),
      );
    u.children.forEach((c, i) => {
      let end = v + ((b - a) * weights[i]) / weights.reduce((a, b) => a + b, 0);
      draw(c, v, end, t);
      v = end;
    });
  }
  if (!layout) {
    draw(n, -106, 106, 65);
    cell(
      n,
      '<circle r="57" fill="#141820" stroke="#656e86" stroke-width="2"/><circle r="49" fill="url(#core)"/><text y="12" font-size="33" font-weight="550" fill="white">' +
        esc(initials(root)) +
        "</text>",
      [
        [-115, 107],
        [115, -82],
      ],
      0,
      0,
    );
  } else {
    let j = 0;
    function node(u) {
      const x = u.dep * 233,
        ys = u.children.map(node),
        y = ys.length ? (ys[0] + ys.at(-1)) / 2 : j++ * 78,
        c = colors[sw(u)];
      ys.forEach((b, i) =>
        edges.push(
          '<path data-link="' +
            u.children[i].key +
            '" d="M' +
            (x + 93) +
            " " +
            y +
            "h23.5V" +
            b +
            'h23.5" stroke="#596077" stroke-width="1.8" fill="none"/>',
        ),
      );
      cell(
        u,
        '<rect x="' +
          (x - 93) +
          '" y="' +
          (y - 31) +
          '" width="186" height="62" rx="10" fill="' +
          c +
          '" fill-opacity=".12" stroke="' +
          c +
          '" stroke-width="1.6"/>',
        [
          [x - 93, y - 31],
          [x + 93, y + 31],
        ],
        x,
        y,
      );
      return y;
    }
    node(n);
  }
  const extent = (points) => {
      let xs = points.map((b) => b[0]),
        ys = points.map((b) => b[1]),
        X = Math.min(...xs),
        Y = Math.min(...ys),
        w = Math.max(...xs) - X,
        h = Math.max(...ys) - Y;
      return { x: X + w / 2, y: Y + h / 2, w, h };
    },
    full = extent(boxes),
    fit = Math.min(
      (W - (small ? 22 : 100)) / full.w,
      Math.max(115, H - top - bottom) / full.h,
      layout ? 1.4 : 1.55,
    ),
    dy = (top - bottom) / 2;
  stage.innerHTML =
    '<svg text-anchor="middle" aria-label="Ancestry of ' +
    esc(name(root)) +
    '"><defs><linearGradient id="core" x2="1" y2="1"><stop stop-color="#495575"/><stop offset="1" stop-color="#202537"/></linearGradient></defs><g id="scene">' +
    edges.join("") +
    cells.join("") +
    "</g></svg>";
  const scene = $("#scene"),
    all = [...scene.querySelectorAll(".cell")],
    links = scene.querySelectorAll("[data-link]");
  function letters(u, k) {
    const nm = label(u.id),
      dt = dates(u.id),
      text = (str, size, y, col, width, weight = 520) =>
        '<text fill="' +
        col +
        '" y="' +
        y +
        '" font-size="' +
        size +
        '" font-weight="' +
        weight +
        '" ' +
        (str.length * size * 0.57 > width
          ? 'textLength="' + width + '" lengthAdjust="spacingAndGlyphs"'
          : "") +
        ">" +
        esc(str) +
        "</text>";
    if (layout) {
      if (k < 0.34) return text(initials(u.id), 34, 11, colors[sw(u)], 164);
      if (k < 0.66) return text(short(u.id).split(" ")[0], 25, 9, "white", 160);
      let second = [dt, u.status].filter(Boolean).join(", ");
      return (
        text(nm, 15, second ? -3 : 5, "white", 163) +
        (second ? text(second, 11.5, 17, "#c7ccd8", 164, 430) : "")
      );
    }
    if (!u.dep)
      return text(
        label(root),
        Math.min(30, Math.max(18, 13 / k)),
        95,
        "white",
        226,
      );
    const primary = u.dep < 6 ? "#090e1f" : "#fafaff",
      detail = u.dep < 6 ? "#14233a" : "#d7e1fa",
      max = u.w - 16;
    let size = Math.min(
        u.arc * 0.42,
        u.dep < 4 ? 32 : 21,
        Math.max(12, 13 / k),
      ),
      width = Math.min(max / (nm.length * 0.53), size);
    if (max * k < 65 || width * k < 9.5) {
      const first = nm.split(" ")[0];
      if (max * k < 26 || size * k < 8.5) {
        if (u.dep > 3 || k < 0.16 || u.arc * k < 11) return "";
        return text(
          initials(u.id),
          Math.min(43, 10 / k),
          Math.min(43, 10 / k) * 0.35,
          primary,
          max,
        );
      }
      return text(
        first,
        Math.min(size, Math.max(12, 11 / k)),
        Math.min(size, Math.max(12, 11 / k)) * 0.34,
        primary,
        max,
      );
    }
    let sub = dt && u.arc > size * 2.75 && size * k > 11.5;
    return (
      text(nm, size, sub ? -size * 0.12 : size * 0.35, primary, max) +
      (sub ? text(dt, size * 0.78, size * 0.92, detail, max, 450) : "")
    );
  }
  let active = "",
    prevScale = 0,
    focused = "";
  function trace(key) {
    if (active === key) return;
    active = key;
    for (let el of all) {
      let on = key.startsWith(el.dataset.key);
      el.classList.toggle("lineage", on);
      el.classList.toggle("dim", !!key && !on);
    }
    for (let el of links)
      el.classList.toggle("lineage", key.startsWith(el.dataset.link));
  }
  function traceAt(el, e) {
    const u = nodes.get(el.dataset.key);
    trace(u.key);
    hover(e, u.id, u.status);
  }
  for (let el of all) {
    el.onmousemove = (e) => {
      if (!e.buttons) traceAt(el, e);
    };
    el.onmouseleave = () => {
      trace("");
      tip.hidden = true;
    };
    el.onblur = () => {
      trace("");
      tip.hidden = true;
    };
    el.onfocus = () => {
      if (!el.matches(":focus-visible")) return;
      let b = el.getBoundingClientRect();
      traceAt(el, {
        clientX: b.left + b.width / 2,
        clientY: b.top + b.height / 2,
      });
    };
    el.onkeydown = (e) => {
      let key = el.dataset.key,
        parent = key.slice(0, -1),
        next = {
          ArrowLeft: parent,
          ArrowRight: key + "0",
          ArrowUp: parent + "0",
          ArrowDown: parent + "1",
          Home: "r",
        }[e.key];
      if (e.key === " ") {
        e.preventDefault();
        person(nodes.get(key).id);
        return;
      }
      if (!nodes.has(next)) return;
      e.preventDefault();
      let target = scene.querySelector('[data-key="' + next + '"]'),
        u = nodes.get(next);
      el.tabIndex = -1;
      target.tabIndex = 0;
      let b = target.getBoundingClientRect(),
        r = stage.getBoundingClientRect();
      if (
        b.left < r.left ||
        b.right > r.right ||
        b.top < r.top ||
        b.bottom > r.bottom - bottom
      )
        recenter(u.x, u.y, z);
      target.focus({ preventScroll: true });
    };
  }
  function recenter(x, y, k) {
    z = k;
    tx = (full.x - x) * fit * z;
    ty = (full.y - y) * fit * z + dy * (1 - z);
    zoomRender();
  }
  window.treeBranch = (key) => {
    if (focused === key) {
      zoom(0);
      return;
    }
    let b = extent(
      [...nodes.values()]
        .filter((u) => u.key.startsWith(key))
        .flatMap((u) => u.points),
    );
    focused = key;
    recenter(
      b.x,
      b.y,
      Math.max(
        1.05,
        Math.min(
          10,
          (W - 48) / b.w / fit,
          Math.max(110, H - top - bottom) / b.h / fit,
        ),
      ),
    );
  };
  zoomRender = () => {
    scene.setAttribute(
      "transform",
      "translate(" +
        (W / 2 + tx) +
        " " +
        (H / 2 + ty) +
        ") scale(" +
        z +
        ") translate(0 " +
        dy +
        ") scale(" +
        fit +
        ") translate(" +
        -full.x +
        " " +
        -full.y +
        ")",
    );
    $(".zoom").textContent = Math.round(z * 100) + "%";
    if (z === 1) focused = "";
    if (scene.dataset.branch !== focused) {
      scene.dataset.branch = focused;
      for (let el of all)
        el.classList.toggle(
          "outside",
          !!focused &&
            !el.dataset.key.startsWith(focused) &&
            !focused.startsWith(el.dataset.key),
        );
      for (let el of links)
        el.classList.toggle(
          "outside",
          !!focused &&
            !el.dataset.link.startsWith(focused) &&
            !focused.startsWith(el.dataset.link),
        );
    }
    for (let a of labels)
      $(".branch-" + a.key).setAttribute(
        "aria-pressed",
        String(focused === a.key),
      );
    if (prevScale && Math.abs(z / prevScale - 1) < 0.045) return;
    prevScale = z;
    for (let el of all) {
      let g = el.querySelector(".letters"),
        str = letters(nodes.get(el.dataset.key), fit * z);
      if (g._last !== str) {
        g.innerHTML = str;
        g._last = str;
      }
    }
  };
  zoomRender();
}
