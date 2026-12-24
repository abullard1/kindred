let groups = [];
function pinOpen(i) {
  let g = groups[i],
    areas = new Set(g.a.map((e) => e.pin[0]));
  if (areas.size === 1 || z >= 69) return placeList(i);
  let f = Math.min(70 / z, 4),
    r = $(".stage").getBoundingClientRect();
  tx = (tx + r.width / 2 - g.X) * f;
  ty = (ty + r.height / 2 - g.Y) * f;
  z *= f;
  zoomRender();
}
function placeList(i) {
  let a =
    i < 0 ? events.filter((e) => inPeriod(e, period) && !e.pin) : groups[i].a;
  shell(
    title(
      i < 0
        ? "Unmapped entries"
        : [...new Set(a.map((e) => e.pin[0]))].join(", "),
    ) +
      "<p>" +
      a.length +
      " entries</p>" +
      a
        .map(
          (e) =>
            '<div class="mapEntry">' +
            personRow(e.id, e.type + ", " + (e.date || "Undated")) +
            '<p class="small">' +
            esc(e.place) +
            " " +
            tag(e.status) +
            "</p></div>",
        )
        .join(""),
  );
}
function places() {
  let a = events.filter((e) => inPeriod(e, period)),
    mapped = a.filter((e) => e.pin);
  space(
    '<div class="group">' +
      periodSelect("period", period) +
      btn("placeList(-1)", a.length - mapped.length + " unmapped") +
      "</div>",
    '<div class="small">' +
      mapped.length +
      " entries, approximate areas</div>",
    '<span class="mapNote">Natural Earth</span>',
    "",
  );
  let W = main.clientWidth || 1100,
    H = main.clientHeight || 640,
    k = Math.min(W / 1240, Math.max(180, H - 140) / 640),
    mx = W / 2,
    my = H / 2;
  const centerX = mapped.length
    ? mapped.reduce((n, e) => n + e.pin[1] * 50, 0) / mapped.length
    : 100;
  const centerY = mapped.length
    ? mapped.reduce((n, e) => n + (54 - e.pin[2]) * 80, 0) / mapped.length
    : 70;
  const span = Math.max(
    1,
    ...mapped.map((e) => (Math.abs(e.pin[1] * 50 - centerX) * 2) / (W - 80)),
    ...mapped.map(
      (e) =>
        (Math.abs((54 - e.pin[2]) * 80 - centerY) * 2) / Math.max(100, H - 160),
    ),
  );
  k = Math.min(k, 1 / span);
  $(".stage").innerHTML =
    '<svg><path id="land" fill="#222730" stroke="#424956" stroke-width=".75" vector-effect="non-scaling-stroke" d="' +
    coastline +
    '"/><g id="pins"></g></svg>';
  zoomRender = () => {
    const scale = k * z,
      x = mx + tx - centerX * scale,
      y = my + ty - centerY * scale;
    $("#land").setAttribute(
      "transform",
      "translate(" + x + " " + y + ") scale(" + scale + ")",
    );
    groups = [];
    for (let e of mapped) {
      let [nm, lon, lat] = e.pin,
        X = x + lon * 50 * scale,
        Y = y + (54 - lat) * 80 * scale,
        g = groups.find(
          (g) => Math.hypot(X - g.X, Y - g.Y) < (W < 600 ? 42 : 62),
        );
      if (!g) {
        g = { X, Y, a: [] };
        groups.push(g);
      }
      g.a.push(e);
    }
    let used = [];
    $("#pins").innerHTML = groups
      .map(({ X, Y, a }, i) => {
        let names = [...new Set(a.map((e) => e.pin[0]))],
          label = names.length === 1 ? names[0] : names.length + " areas",
          r = 12 + Math.log(a.length) * 2,
          show = !used.some(
            ([b, c]) => Math.abs(X - b) < 100 && Math.abs(Y - c) < 55,
          );
        if (show) used.push([X, Y]);
        return (
          '<g tabindex="0" role="button" aria-label="' +
          esc(names.join(", ")) +
          " (" +
          a.length +
          ")" +
          '" class="node" onclick="pinOpen(' +
          i +
          ')" text-anchor="middle" transform="translate(' +
          X +
          " " +
          Y +
          ')"><circle r="' +
          (r + 5) +
          '" fill="#a2aaff20"/><circle r="' +
          r +
          '" fill="#afbaff" stroke="#d1d6ff"/><text y="4" font-size="12" font-weight="600" fill="#131634">' +
          a.length +
          "</text>" +
          (show
            ? '<text class="maplabel" y="' +
              (r + 18) +
              '">' +
              esc(label) +
              "</text>"
            : "") +
          "</g>"
        );
      })
      .join("");
    $(".zoom").textContent = Math.round(z * 100) + "%";
  };
  zoomRender();
}
