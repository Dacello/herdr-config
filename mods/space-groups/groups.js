// Folder groups and generated icons for the spaces list.
//
// Configured through the layout block's props, all optional:
//   groups: [{ name, match?: ["/src/my_repo", ...], spaces?: ["Exact space name"], color?, icons?: ["🦊", ...] }]
//   other:  name of the group for spaces no group matches (default "Other")
//   icons:  pool for "other" spaces and groups without their own; [] shows initials
//
// A space joins the group picked for it in the icon picker (shared("space.groups")),
// else the first group listing its name in `spaces`, else the first with a `match`
// substring in its live folder, the folder it was made in, or its name. Icons chosen in
// the picker are kept in shared("space.icons") and beat generated ones.

import { div, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { props, shared, setShared, openOverlay } from "herdr";

const DEFAULT_ICONS = [
  "🦊", "🐙", "🦉", "🐸", "🐢", "🦔", "🦦", "🐧", "🐳", "🦈", "🐝", "🦋", "🐉", "🦄", "🐺", "🦁",
  "🌵", "🍄", "🪴", "🌻", "🌊", "🌙", "⭐", "☀️", "⛰️", "🏝️", "🧊", "🔥", "⚡", "🌈", "🪐", "☄️",
  "🚀", "🛸", "🛰️", "🔭", "🧪", "🧬", "🧲", "🔮", "🧩", "🎲", "🎯", "🎨", "🎸", "🎧", "📚", "💎",
];

export function config() {
  const p = props() ?? {};
  const groups = (p.groups ?? []).filter((g) => g?.name);
  const other = p.other ?? "Other";
  const icons = p.icons ?? DEFAULT_ICONS;
  return { groups, other, icons, poolOf: (name) => groups.find((g) => g.name === name)?.icons ?? icons };
}

// Space id -> group name. `place(space)` is where the space's terminal is now.
export function classify(spaces, cfg, place) {
  const pinned = shared("space.groups") ?? {};
  const known = new Set([...cfg.groups.map((g) => g.name), cfg.other]);
  const out = new Map();
  for (const s of spaces) {
    let name = known.has(pinned[s.id]) ? pinned[s.id] : cfg.groups.find((g) => (g.spaces ?? []).includes(s.name))?.name;
    if (name) { out.set(s.id, name); continue; }
    name = cfg.other;
    for (const text of [place(s) ?? "", s.folder ?? "", s.name ?? ""]) {
      const g = cfg.groups.find((g) => (g.match ?? []).some((m) => m && text.includes(m)));
      if (g) { name = g.name; break; }
    }
    out.set(s.id, name);
  }
  return out;
}

// A stable index for an id, so a space keeps its icon across restarts and renames.
function hash(id) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return h >>> 0;
}

// Space id -> icon: a picked one, else the name's leading emoji, else a pool icon no
// other space in its group shows (repeats only once the pool runs out). No entry: use initials.
export function assignIcons(spaces, groupOf, cfg, leadingEmoji) {
  const chosen = shared("space.icons") ?? {};
  const own = (s) => chosen[s.id] ?? leadingEmoji(s.name);
  const out = new Map();
  const byGroup = new Map();
  for (const s of spaces) {
    const name = groupOf.get(s.id);
    byGroup.set(name, [...(byGroup.get(name) ?? []), s]);
  }
  for (const [name, members] of byGroup) {
    const pool = cfg.poolOf(name);
    const used = new Set(members.map(own).filter(Boolean));
    for (const s of members) {
      const icon = own(s);
      if (icon) { out.set(s.id, icon); continue; }
      if (!pool.length) continue;
      let at = hash(s.id) % pool.length;
      for (let n = 0; n < pool.length && used.has(pool[at]); n++) at = (at + 1) % pool.length;
      used.add(pool[at]);
      out.set(s.id, pool[at]);
    }
  }
  return out;
}

// Drops picked icons and groups of spaces that are gone.
export function prunePicks(ids) {
  for (const key of ["space.icons", "space.groups"]) {
    const picks = shared(key) ?? {};
    const kept = Object.fromEntries(Object.entries(picks).filter(([id]) => ids.has(id)));
    if (Object.keys(kept).length !== Object.keys(picks).length) setShared(key, kept);
  }
}

let folded = null;
const loadFolded = () => {
  if (folded) return folded;
  try { folded = new Set(JSON.parse(localStorage.getItem("groups.folded") ?? "[]")); } catch { folded = new Set(); }
  return folded;
};

// The rows under a foldable header per group, in config order with the "other" group last.
// Returns the list's children and the index of the active space's row among them (-1 if hidden).
export function groupedRows(rows, groupOf, cfg, draw, t) {
  const shut = loadFolded();
  const names = [...cfg.groups.map((g) => g.name), cfg.other];
  const items = [];
  let activeAt = -1;
  for (const name of names) {
    const members = rows.filter((r) => groupOf.get(r.w.id) === name);
    if (!members.length) continue;
    const isShut = shut.has(name);
    const color = cfg.groups.find((g) => g.name === name)?.color ?? t.dim;
    items.push(h_flex().id(`group-${name}`).h(26).mt(items.length ? 6 : 0).flex_none().px(8).gap(7).items_center()
      .text_size(11).text_color(t.muted).cursor_pointer().rounded(6).hover((s) => s.bg(t.hover))
      .on_click((_e, cx) => {
        isShut ? shut.delete(name) : shut.add(name);
        localStorage.setItem("groups.folded", JSON.stringify([...shut]));
        cx.notify();
      })
      .child(div().size(7).rounded(4).flex_none().bg(color))
      .child(div().flex_1().truncate().child(name.toUpperCase()))
      .child(div().flex_none().text_color(t.dim).child(String(members.length)))
      .child(svg(`mods/workspace-chrome/chevron-${isShut ? "right" : "down"}.svg`).size(11).flex_none()));
    if (isShut) continue;
    const first = members.findIndex((r) => r.w.active);
    if (first >= 0) activeAt = items.length + first;
    items.push(...members.map(draw));
  }
  return { items, activeAt };
}

// The 18px avatar: the icon on a tile edged in the space's color, else the initial on
// that color. Clicking it opens the icon picker.
export function avatar(w, icon, initial, fill, t, cfg) {
  const pools = [...cfg.groups.map((g) => ({ name: g.name, icons: cfg.poolOf(g.name) })), { name: cfg.other, icons: cfg.icons }]
    .filter((g) => g.icons.length);
  const box = h_flex().id(`avatar-${w.id}`).size(18).flex_none().rounded(5).items_center().justify_center()
    .cursor_pointer().hover((s) => s.opacity(0.8))
    .on_click((_e, cx) => {
      cx.stop_propagation();
      const groups = [...cfg.groups.map((g) => g.name), cfg.other];
      openOverlay({ mod: "space-icon", kind: "popup", width: 300, height: 520, props: { space: w.id, name: w.name, pools, groups } });
    });
  if (icon) return box.bg(t.raised).border_1().border_color(fill).text_size(11).child(icon);
  return box.bg(fill).text_size(10.5).font_bold().text_color("#ffffff").child(initial);
}

