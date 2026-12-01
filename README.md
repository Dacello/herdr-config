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

