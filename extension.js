// SPDX-License-Identifier: GPL-2.0-or-later
//
// SoleraGlass — Self-contained GNOME Shell theme & top bar layout extension.
// Moves the date/clock menu (dateMenu) to the far right end of the top bar
// (macOS style) and keeps it pinned there as other indicators are added.

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

export default class SoleraGlassExtension extends Extension {
    enable() {
        this._moving = false;
        this._rightBoxSignalId = 0;
        this._sessionModeSignalId = 0;

        this._moveClockToRight();

        const rightBox = Main.panel._rightBox;
        if (rightBox) {
            this._rightBoxSignalId = rightBox.connect('child-added', () => {
                this._keepClockAtFarRight();
            });
        }

        if (Main.sessionMode) {
            this._sessionModeSignalId = Main.sessionMode.connect('updated', () => {
                if (Main.sessionMode.currentMode === 'user')
                    this._moveClockToRight();
            });
        }
    }

    disable() {
        const rightBox = Main.panel._rightBox;
        if (rightBox && this._rightBoxSignalId) {
            rightBox.disconnect(this._rightBoxSignalId);
            this._rightBoxSignalId = 0;
        }

        if (Main.sessionMode && this._sessionModeSignalId) {
            Main.sessionMode.disconnect(this._sessionModeSignalId);
            this._sessionModeSignalId = 0;
        }

        this._restoreClockToCenter();
    }

    _getDateMenuContainer() {
        return Main.panel?.statusArea?.dateMenu?.container ?? null;
    }

    _moveClockToRight() {
        if (this._moving)
            return;

        const container = this._getDateMenuContainer();
        const rightBox = Main.panel?._rightBox;
        if (!container || !rightBox)
            return;

        this._moving = true;
        try {
            const parent = container.get_parent();
            if (parent && parent !== rightBox) {
                parent.remove_child(container);
                rightBox.add_child(container);
            } else if (!parent) {
                rightBox.add_child(container);
            } else {
                this._keepClockAtFarRight();
            }
        } finally {
            this._moving = false;
        }
    }

    _keepClockAtFarRight() {
        if (this._moving)
            return;

        const container = this._getDateMenuContainer();
        const rightBox = Main.panel?._rightBox;
        if (!container || !rightBox)
            return;

        if (container.get_parent() !== rightBox)
            return;

        if (rightBox.get_last_child() === container)
            return;

        this._moving = true;
        try {
            rightBox.set_child_above_sibling(container, null);
        } finally {
            this._moving = false;
        }
    }

    _restoreClockToCenter() {
        if (this._moving)
            return;

        const container = this._getDateMenuContainer();
        const centerBox = Main.panel?._centerBox;
        if (!container || !centerBox)
            return;

        this._moving = true;
        try {
            const parent = container.get_parent();
            if (parent && parent !== centerBox) {
                parent.remove_child(container);
                centerBox.insert_child_at_index(container, 0);
            }
        } finally {
            this._moving = false;
        }
    }
}
