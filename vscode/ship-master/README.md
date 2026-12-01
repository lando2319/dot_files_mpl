# ship-master (VS Code extension)

One keypress (drumpad knob → `ctrl+option+cmd+N` via MidiShortcut) that, on the `staging` branch of the open workspace:

1. `git pull`
2. `git push`
3. `git push origin staging:master` (fast-forward only — rejected if master has diverged, e.g. a VM commit)

No terminal or task. Status bar shows progress/success; failures pop a VS Code error and details go to `/tmp/ship-master.log`.

Why an extension instead of a VS Code task: shell tasks for this kept failing with "The specified task is missing an execution" (the task terminal was torn down before the command ran).

## Install on a new machine

```bash
code --install-extension ~/dot_files_mpl/vscode/ship-master/ship-master.vsix
```

The keybinding lives in VS Code's user `keybindings.json` (covered by Settings Sync):

```json
{ "key": "ctrl+alt+cmd+n", "command": "shipMaster.run" }
```

## Rebuild the .vsix after editing `extension/`

```bash
cd ~/dot_files_mpl/vscode/ship-master
rm -f ship-master.vsix && zip -qr ship-master.vsix '[Content_Types].xml' extension.vsixmanifest extension
code --install-extension ship-master.vsix --force
```
Bump `version` in both `extension/package.json` and `extension.vsixmanifest` when changing it.
