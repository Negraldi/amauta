"use strict";
// Paging and table helpers: every list the portal cuts for length says "Showing N of M" and offers the rest (T15 rule: no silent caps);
// a sorted table gives the keyboard focus back to the header that was used.
// Shares the globals of app.js, loaded before the page scripts.

// A list of `rows` that shows `page` of them, then "Showing N of M." with a Show more button until all are on the page.
// `renderRow(row)` returns one element; `extra` adds attributes to the <ul>. `total` is the real size when the rows
// themselves are only a part (the server cut them): the sentence keeps saying so after every row sent is on the page.
function pagedList(rows, page, renderRow, extra, total) {
  const list = h("ul", extra || { class: "items" }, rows.slice(0, page).map(renderRow));
  const all = Math.max(total || 0, rows.length);
  if (all <= page) return list;
  const box = h("div", null);
  let shown = Math.min(page, rows.length);
  const button = h("button", { type: "button", class: "show-more" }, t("more.button"));
  const draw = () => {
    const note = h("p", { class: "muted" }, t("more.showing", { shown: fmt(shown), total: fmt(all) }));
    box.replaceChildren(list, ...(shown < all ? [note] : []), ...(shown < rows.length ? [button] : []));
  };
  button.addEventListener("click", () => {
    const added = rows.slice(shown, shown + page).map(renderRow);
    list.append(...added);
    shown += added.length;
    draw();
    if (added[0] && added[0].setAttribute) { added[0].setAttribute("tabindex", "-1"); if (added[0].focus) added[0].focus(); }
    if (shown < rows.length && button.focus) button.focus();
  });
  draw();
  return box;
}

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

// Phones sort with one labelled select (the header row is hidden there; style.css): the same columns and the same state.
function sortSelect(id, columns, s) {
  const name = (c) => (typeof c.label === "string" ? c.label : c.key);
  const options = columns.map((c) => h("option", { value: c.key }, name(c)));
  const sel = h("select", { class: "sort-by", "aria-label": t("table.sortBy") }, options);
  sel.value = s.key;
  refocusSorted(id, null, sel);
  sel.addEventListener("change", () => {
    const c = columns.find((x) => x.key === sel.value) || columns[0];
    state.sort[id] = { key: c.key, dir: c.num ? -1 : 1 };
    state.refocus = { id, key: null };
    render();
  });
  return h("label", { class: "sort-by-row" }, h("span", null, t("table.sortBy")), sel);
}
