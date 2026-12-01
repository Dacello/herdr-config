# herdr-config

My [Herdr](https://herdr.dev) desktop app config, tracked from `~/.config/herdr-app`.

- `themes/chop.json`: dark navy and emerald theme based on chop.poker
- `settings.json`: fonts, zoom, sounds, theme
- `keys.json`: key bindings
- `layouts/`: window layouts

Apply the theme with `herdr-app do app.theme --name chop`.

## Space groups

`mods/space-groups` is Herdr's spaces sidebar with foldable folder groups and generated emoji icons. Its additions live in `mods/space-groups/groups.js`; `main.js` stays close to Herdr's original. Configure it in the layout block's `props` (all optional):

```json
{ "mod": "space-groups", "props": {
  "groups": [
    { "name": "Work", "match": ["/src/work_repo"], "color": "#fcd34d", "icons": ["⚡", "🚀"] },
    { "name": "Side projects", "match": ["/src/side"] },
    { "name": "Personal", "match": ["/.config/"], "spaces": ["Herdr Setup"] }
  ],
  "other": "Other",
  "icons": ["🦊", "🐙"]
} }
```

A space goes in the group picked for it in the icon popup, else the first group listing its exact name in `spaces`, else the first with a `match` substring in its current folder, the folder it was made in, or its name. Click a space's icon to pick an icon or group, roll a random icon, or type a prompt that asks Claude (`claude -p`) for ideas (`mods/space-icon`).

Each row shows the space's agent status and how long it has held it, with the repo and branch on a line under the name. A terminal labeled `work.folder` (`hc label <t> work.folder=<path>`) puts its space in that checkout, for agents that work in another clone than they started in. `clones` (`[["^revelry_ai--alt--(\\d+)$", "alt-$1"]]`) marks repos that are clones: their rows show the label as a badge in the group's color, with only the branch under the name, and spaces named with `stale_prefix` (default `stale · `) are dimmed and folded under their group's "Stale" line.

The sort menu by "Spaces" sets each group's order: Manual (as made or dragged), A–Z, Recent (latest agent activity first) and Clone (main, alt, alt-2, ..., then spaces outside a clone).

Spaces with no `work.folder` label show their agent's terminal title on the second line instead, so cross-clone agents say what they're doing.

## Needs you

`mods/agent-inbox` replaces Herdr's agents list in the sidebar. It shows only blocked and done agents (plus pinned ones), the longest waiting first, since the spaces list already shows every agent's status.

## Dev panes

`bin/dev-panes SPACE_ID FOLDER` gives a space its agent on the left, the dev server (`iex -S mix phx.server`) top right and a shell bottom right, all in FOLDER, and labels the agent's terminal `work.folder`. `--server CMD` runs something else; `--no-server` adds only the shell. Workspace scripts that open spaces (`bin/clone-space` in rev_ai_mono and chop_mono) call it.
