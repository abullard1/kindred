"use strict";

function clearMedia() {
  for (const [id, url] of Object.entries(files)) {
    URL.revokeObjectURL(url);
    delete files[id];
  }
  for (const id of Object.keys(images)) delete images[id];
}

function chooseFile(id) {
  const picker = $("#media");
  picker.multiple = !id;
  picker.onchange = async () => {
    const active = archive;
    let loaded = 0;
    const failures = [];
    for (const file of picker.files) {
      const matches = id
        ? [records[id]]
        : archive.sources.filter(
            (s) => s.file?.split(/[\\/]/).at(-1) === file.name,
          );
      if (matches.length !== 1) {
        failures.push("Missing or ambiguous filename.");
        continue;
      }
      try {
        const source = matches[0];
        if (
          source.file &&
          !source.sha256 &&
          source.file.split(/[\\/]/).at(-1) !== file.name
        )
          throw Error(
            "File name differs from the reference. Review the source first.",
          );
        const hash = await checksum(file);
        if (archive !== active) return;
        if (source.sha256 && hash !== source.sha256.toLowerCase())
          throw Error("Checksum mismatch. Check the original file.");
        const pdf = file.type === "application/pdf";
        if (!pdf) {
          if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
            throw Error("Choose PNG, JPEG, WebP or PDF.");
          const bitmap = await createImageBitmap(file);
          bitmap.close();
        }
        if (archive !== active) return;
        if (!source.sha256 || !source.file) {
          source.sha256 = hash;
          source.file ||= file.name;
          dirty = true;
        }
        if (files[source.id]) URL.revokeObjectURL(files[source.id]);
        files[source.id] = URL.createObjectURL(file);
        if (pdf) delete images[source.id];
        else images[source.id] = files[source.id];
        loaded++;
      } catch (error) {
        failures.push(error.message);
      }
    }
    picker.value = "";
    if (loaded) {
      refresh();
      go(page, false);
      if (id) view(id);
    }
    const result =
      loaded + (loaded === 1 ? " file opened. " : " files opened. ");
    toast(
      result +
        (failures.length
          ? failures.length + " skipped. " + failures[0]
          : "Export to keep new file references."),
    );
  };
  picker.click();
}
async function checksum(file) {
  const bytes = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

// Illustrations are part of the teaching example only. Never resolve a path from imported JSON.
function demoMedia() {
  for (const s of example.sources) images[s.id] = "assets/" + s.id + ".svg";
}
