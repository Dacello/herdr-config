// Picks a space's sidebar icon. Opened as a popup with props
// { space, name, pools: [{ name, icons }] }; the choice goes to shared("space.icons").

import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { props, closeOverlay, theme, shared, setShared } from "herdr";

export default class SpaceIcon extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  set(icon) {
    const p = props();
    const icons = { ...(shared("space.icons") ?? {}) };
    if (icon) icons[p.space] = icon; else delete icons[p.space];
    setShared("space.icons", icons);
    closeOverlay(p.overlay);
  }

  render(_cx) {
    const t = theme();
    const p = props() ?? {};
    const current = (shared("space.icons") ?? {})[p.space];
    const all = (p.pools ?? []).flatMap((g) => g.icons ?? []);
    const action = (id, label, onClick) =>
      h_flex().id(id).h(26).px(10).items_center().rounded(6).bg(t.raised).text_size(12).text_color(t.foreground)
        .cursor_pointer().hover((s) => s.bg(t.hover)).on_click(onClick).child(label);
    const cell = (icon, key) =>
      h_flex().id(key).size(30).items_center().justify_center().rounded(6).text_size(17).cursor_pointer()
        .when(icon === current, (el) => el.bg(t.selected).border_1().border_color(t.accent))
        .hover((s) => s.bg(t.hover)).on_click(() => this.set(icon)).child(icon);
    return v_flex()
      .id("space-icon")
      .track_focus(this.handle)
      .on_key_down((e, cx) => {
        if (e.key !== "escape") return;
        closeOverlay(props().overlay);
        cx.stop_propagation();
      })
      .size_full().min_h(0).p(12).gap(10).rounded(8).bg(t.popover)
      .child(h_flex().items_center().gap(8)
        .child(div().flex_1().truncate().text_size(13).font_semibold().text_color(t.foreground).child(p.name ?? "Space icon"))
        .child(div().text_size(11).text_color(t.dim).child("Esc")))
      .child(h_flex().gap(6)
        .child(action("random", "🎲 Random", () => all.length && this.set(all[Math.floor(Math.random() * all.length)])))
        .child(action("auto", "Auto", () => this.set(null))))
      .child(v_flex().flex_1().min_h(0).gap(8).overflow_y_scrollbar()
        .children((p.pools ?? []).map((g, gi) => v_flex().gap(4)
          .child(div().text_size(10.5).text_color(t.dim).child((g.name ?? "").toUpperCase()))
          .child(h_flex().flex_wrap().gap(2).children((g.icons ?? []).map((icon, i) => cell(icon, `icon-${gi}-${i}`)))))));
  }
}

