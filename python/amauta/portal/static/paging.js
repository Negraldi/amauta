"use strict";
// Paging and table helpers: every list the portal cuts for length says "Showing N of M" and offers the rest (T15 rule: no silent caps);
// a sorted table gives the keyboard focus back to the header that was used.
// Shares the globals of app.js, loaded before the page scripts.

// A list of `rows` that shows `page` of them, then "Showing N of M." with a Show more button until all are on the page.
// `renderRow(row)` returns one element; `extra` adds attributes to the <ul>. `total` is the real size when the rows
// themselves are only a part (the server cut them): the sentence keeps saying so after every row sent is on the page.
function pagedList(rows, page, renderRow, extra, total, options = {}) {
  const list = h("ul", extra || { class: "items" }, rows.slice(0, page).map(renderRow));
  const all = Math.max(total || 0, rows.length);
  if (all <= page) return list;
  const box = h("div", null);
  let shown = Math.min(page, rows.length);
  const button = h("button", { type: "button", class: "show-more" }, t("more.button"));
  const draw = () => {
    const note = h("p", { class: "muted" }, t("more.showing", { shown: fmt(shown), total: fmt(all) }));
    const endNote = shown === rows.length && shown < all ? options.limitNote : null;
    box.replaceChildren(list, ...[shown < all && note, shown < rows.length && button, endNote].filter(Boolean));
  };
  button.addEventListener("click", () => {
    const added = rows.slice(shown, shown + page).map(renderRow);
    list.append(...added);
    shown += added.length;
    draw();
    if (added[0] && added[0].setAttribute) { added[0].setAttribute("tabindex", "-1"); if (added[0].focus) added[0].focus(); }
    if (!options.focusAdded && shown < rows.length && button.focus) button.focus();
  });
  draw();
  return box;
}

const sortDirection = (column) => (column.num ? -1 : 1);
const refocus = (id, key) => { state.refocus = { id, key }; };
// A sort re-renders the page. Preserve the input that initiated the sort, not just its column.
function refocusSorted(id, key, control) {
  const r = state.refocus;
  if (!r || r.id !== id || r.key !== key) return;
  state.refocus = null;
  setTimeout(() => { if (control.isConnected !== false) control.focus(); }, 0);
}

const stackMedia = globalThis.matchMedia?.("(width < 35rem)");
const sortTabIndex = () => (stackMedia?.matches ? -1 : 0);
stackMedia?.addEventListener("change", () => {
  for (const th of document.querySelectorAll("table.stack th[data-key]")) th.tabIndex = sortTabIndex();
});

// The phone layout keeps the same sortable columns and both directions as the visible desktop headers.
function sortSelect(id, columns, s) {
  const label = t(id === "projects" ? "table.sortProjects" : id === "pfolders" ? "table.sortFolders" : "table.sortBy");
  const options = columns.map((c) => h("option", { value: c.key }, typeof c.label === "string" ? c.label : c.key));
  const sel = h("select", { class: "sort-by", "aria-label": label }, options);
  const update = (key, dir, control) => {
    state.sort[id] = { key, dir };
    refocus(id, control);
    render();
  };
  sel.value = s.key;
  refocusSorted(id, null, sel);
  sel.addEventListener("change", () => {
    const c = columns.find((x) => x.key === sel.value) || columns[0];
    update(c.key, sortDirection(c), null);
  });
  const direction = h("button", { type: "button", class: "sort-direction", onclick: () => update(s.key, -s.dir, false) },
    t("table.sortOrder", { order: t(s.dir > 0 ? "table.ascending" : "table.descending") }));
  refocusSorted(id, false, direction);
  return h("div", { class: "sort-by-row" }, h("label", null, h("span", null, label), sel), direction);
}
