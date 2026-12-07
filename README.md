# SoleraGlass

[![GNOME Shell](https://img.shields.io/badge/GNOME%20Shell-48%20--%2051-4A86CF?logo=gnome&logoColor=white)](https://gitlab.gnome.org/GNOME/gnome-shell)
[![License: GPL-2.0-or-later](https://img.shields.io/badge/License-GPL--2.0--or--later-blue.svg)](LICENSE)
[![Solera Linux](https://img.shields.io/badge/Part%20of-Solera%20Linux-FF8C00)](https://soleralinux.org)

A self-contained **GNOME Shell** extension that brings a clean, transparent **macOS Tahoe (Liquid Glass)**-inspired top bar and right-aligned clock layout to GNOME — with **zero external extension dependencies**.

Part of the **[Solera Linux](https://soleralinux.org)** project.

---

## Features

- **Real Liquid Glass Backdrop Blur**: a live `Shell.BlurEffect` (GNOME's own native blur, the same kind the lock screen uses) blurs the actual desktop/windows behind the top bar — not just a translucent tint — the way macOS's menu bar does it. A thin, very light tint sits on top for legibility.
- **High-Contrast Text & Icons**: Crisp drop shadows on labels, status icons, and workspace indicators so items stay readable even over bright or detailed wallpapers.
- **Liquid Glass Pill Highlights**: Smoked translucent glass pills with subtle specular borders on hover, focus, and active/open states.
- **macOS-Style Right-Aligned Clock**: Moves the date and time indicator (`dateMenu`) to the far-right end of `#panelRight` and keeps it pinned there as other indicators are added.
- **100% Self-Contained**: Pure GNOME Shell CSS + a lightweight GJS extension using only GNOME's own built-in blur effect. Does **not** require *User Themes*, *Blur my Shell*, *Just Perfection*, or any third-party extension.
- **Clean Enable/Disable**: Restores the default top bar styling and centered clock cleanly when disabled.

## Compatibility

- **GNOME Shell**: `48`, `49`, `50`, `51`

## Installation

### From source (recommended)

```bash
git clone https://github.com/calambrenet/gnome-shell-extension-solera-glass.git
cd gnome-shell-extension-solera-glass
make install
```

On **Wayland**, log out and log back in once so GNOME Shell discovers the newly installed local extension, then enable it:

```bash
gnome-extensions enable solera-glass@soleralinux.org
```

### Build a distributable zip bundle

```bash
make zip
```

This generates `solera-glass@soleralinux.org.shell-extension.zip`, ready to install via `gnome-extensions install` or upload to extensions.gnome.org.

### Uninstall

```bash
make uninstall
```

## Notes for Blur my Shell users

SoleraGlass does **not** need *Blur my Shell*. If you also have *Blur my Shell* enabled for other components (such as the dock or overview), its own panel blur conflicts with SoleraGlass's: it overrides the panel's background and ends up looking darker/more opaque than intended, masking SoleraGlass's own blur. Disable just its panel override (Solera itself ships this default out of the box via `solera-config`; this is only needed on a manual/standalone install):

```bash
gsettings --schemadir /usr/share/gnome-shell/extensions/blur-my-shell@aunetx/schemas \
  set org.gnome.shell.extensions.blur-my-shell.panel blur false
gsettings --schemadir /usr/share/gnome-shell/extensions/blur-my-shell@aunetx/schemas \
  set org.gnome.shell.extensions.blur-my-shell.panel override-background false
```

## Project Structure

```text
gnome-shell-extension-solera-glass/
├── extension.js     # Moves and pins the clock/date menu to the far right of #panelRight
├── stylesheet.css   # Self-contained macOS Tahoe Liquid Glass top bar CSS
├── metadata.json    # GNOME Shell extension manifest
├── Makefile         # install / uninstall / zip helpers
├── LICENSE          # GPL-2.0-or-later
└── README.md
```

## Author

- **José Luis Castro** ([@calambrenet](https://github.com/calambrenet))
- Project: [https://soleralinux.org](https://soleralinux.org)

## License

Licensed under the **GNU General Public License v2.0 or later** (`GPL-2.0-or-later`). See [LICENSE](LICENSE) for full details.
