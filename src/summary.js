function summary() {
  const chapters = archive.claims.filter(
    (c) => c.grade !== "Rejected" && c.sources.length && c.reason,
  );
  if (!chapters.length) {
    main.innerHTML =
      '<div class="content">' +
      heading(
        "Summary",
        "Link a claim to a source and add its reasoning to create a chapter.",
      ) +
      "</div>";
    return;
  }
  main.innerHTML =
    '<article class="chapters"><div class="row spread"><h1>' +
    (archive.demo ? "Lantern / Reed" : "Kindred") +
    "</h1>" +
    btn(
      "window.print()",
      icon("download") + " PDF",
      "border noprint",
      "Print or save PDF",
    ) +
    '</div><div class="chapterNav noprint"><select aria-label="Jump to chapter" onchange="jumpStory(+this.value)"></select><span class="grow"></span>' +
    ib("nextStory(-1)", "chevron-left", "Previous chapter") +
    ib("nextStory(1)", "chevron-right", "Next chapter") +
    '</div><div class="story">' +
    chapters
      .map((c) => {
        const source =
          records[c.sources.find((id) => images[id]) || c.sources[0]];
        const figure = img(source)
          ? '<img loading="lazy" src="' +
            img(source) +
            '" alt="' +
            esc(source.citation) +
            '">'
          : '<blockquote class="paper">' +
            esc(source.transcript) +
            "</blockquote>";
        return (
          '<section class="chapter">' +
          btn(
            "view('" + source.id + "')",
            figure +
              "<small>" +
              icon("zoom-in") +
              esc(source.citation) +
              "</small>",
            "figure printScan",
          ) +
          "<div>" +
          mini(name(c.person) + " / " + c.grade) +
          "<h2>" +
          esc(c.text) +
          "</h2><p>" +
          esc(c.reason) +
          "</p></div></section>"
        );
      })
      .join("") +
    "</div></article>";
  const list = [...main.querySelectorAll(".chapter")],
    bar = main.querySelector(".chapterNav"),
    sel = bar.querySelector("select");
  sel.innerHTML = list
    .map((el, i) =>
      opt(
        i,
        String(i + 1).padStart(2, "0") +
          "   " +
          el.querySelector("h2").textContent,
        0,
      ),
    )
    .join("");
  main.onscroll = () => {
    const edge = bar.getBoundingClientRect().bottom + 45;
    let idx =
      list.filter((el) => el.getBoundingClientRect().top <= edge).length - 1;
    if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4)
      idx = list.length - 1;
    sel.selectedIndex = Math.max(0, idx);
    bar
      .querySelectorAll("button")
      .forEach(
        (el, k) =>
          (el.disabled = k
            ? sel.selectedIndex === list.length - 1
            : sel.selectedIndex === 0),
      );
  };
  main.onscroll();
}
function jumpStory(i) {
  const el = main.querySelectorAll(".chapter")[i];
  if (!el) return;
  const bar = main.querySelector(".chapterNav");
  main.scrollTop +=
    el.getBoundingClientRect().top -
    main.getBoundingClientRect().top -
    bar.offsetHeight -
    18;
  bar.querySelector("select").selectedIndex = i;
}
function nextStory(n) {
  jumpStory(main.querySelector(".chapterNav select").selectedIndex + n);
}
