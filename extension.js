// SPDX-License-Identifier: GPL-2.0-or-later
//
// SoleraGlass — Self-contained GNOME Shell theme & top bar layout extension.
// Moves the date/clock menu (dateMenu) to the far right end of the top bar
// (macOS style) and keeps it pinned there as other indicators are added.

import St from 'gi://St';
import Shell from 'gi://Shell';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

// Liquid Glass backdrop blur — a real live blur of the desktop/windows
// behind the top bar, like macOS's menu bar (not just a translucent tint).
//
// Shell.BlurEffect in BlurMode.BACKGROUND produces NO visible effect when
// attached directly to Main.panel (tried first, reverted). It needs a
// dedicated actor that is a SIBLING of Main.panel — inserted into
// Main.panel.get_parent() — sized/positioned to track the panel, because
// BACKGROUND mode blurs whatever is painted behind *that actor*, and
// Main.panel itself has its own children painted into the same layer.
// This mirrors aunetx/blur-my-shell's src/panel.js (its non-static path).
//
// `radius` is this GNOME version's actual property name (confirmed via
// GObject introspection against the installed Shell-51 typelib — older
// gnome-shell releases called it `blur_radius`, then `sigma`; don't trust
// an example found online without re-checking against the running shell).
//
// Known gnome-shell bug (https://gitlab.gnome.org/GNOME/gnome-shell/-/issues/2857):
// this blur mode doesn't repaint itself when what's behind it changes, so
// we force a repaint on pointer activity over the panel.
//
// A stepped multi-band falloff (strong blur near the top, fading band by
// band to ~0 at the bottom) was tried to avoid a hard edge, but the bands
// themselves were clearly visible as discrete steps — worse than a single
// clean edge. Back to one flat band for the whole bar height, kept subtle
// enough that the edge barely registers.
const BLUR_BANDS = [
    {heightFraction: 1.0, radius: 4, brightness: 0.98},
];

export default class SoleraGlassExtension extends Extension {
    enable() {
        this._moving = false;
        this._rightBoxSignalId = 0;
        this._sessionModeSignalId = 0;
        this._blurSignals = [];
        this._blurBands = [];
        this._blurBackgroundParent = null;

        this._moveClockToRight();
        this._addBackdropBlur();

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

        this._removeBackdropBlur();
        this._restoreClockToCenter();
    }

    get _monitor() {
        return Main.layoutManager.primaryMonitor;
    }

    _connectBlur(obj, signal, handler) {
        if (!obj)
            return;
        this._blurSignals.push([obj, obj.connect(signal, handler)]);
    }

    _addBackdropBlur() {
        try {
            const monitor = this._monitor;
            if (!monitor)
                return;

            this._blurBackgroundParent = new St.Widget({
                style_class: 'solera-glass-backdrop-parent',
                x: monitor.x,
                y: monitor.y,
                width: monitor.width,
                height: 0,
            });

            for (const band of BLUR_BANDS) {
                const effect = new Shell.BlurEffect({
                    brightness: band.brightness,
                    radius: band.radius,
                    mode: Shell.BlurMode.BACKGROUND,
                });
                const actor = new St.Widget({style_class: 'solera-glass-backdrop'});
                actor.add_effect(effect);
                this._blurBackgroundParent.add_child(actor);
                this._blurBands.push({actor, effect, heightFraction: band.heightFraction});
            }

            // Sibling of Main.panel, painted first (index 0) so the panel
            // and its children still paint on top of it normally.
            Main.panel.get_parent().insert_child_at_index(this._blurBackgroundParent, 0);

            this._updateBlurSize();

            const queueRepaint = () => {
                for (const {effect} of this._blurBands)
                    effect.queue_repaint();
            };
            this._connectBlur(Main.panel, 'enter-event', queueRepaint);
            this._connectBlur(Main.panel, 'leave-event', queueRepaint);
            this._connectBlur(Main.panel, 'button-press-event', queueRepaint);
            for (const child of Main.panel.get_children()) {
                this._connectBlur(child, 'enter-event', queueRepaint);
                this._connectBlur(child, 'leave-event', queueRepaint);
            }

            this._connectBlur(Main.panel, 'notify::height', () => this._updateBlurSize());
            this._connectBlur(Main.layoutManager, 'monitors-changed', () => this._updateBlurSize());

            // Solera's own corner actors aren't styled transparent, so hide
            // them (same reasoning as blur-my-shell): they'd otherwise show
            // as opaque squares poking out from under the blurred bar.
            Main.panel._leftCorner?.hide();
            Main.panel._rightCorner?.hide();
        } catch (error) {
            console.warn(`[SoleraGlass] Could not enable backdrop blur: ${error}`);
            this._removeBackdropBlur();
        }
    }

    _updateBlurSize() {
        if (!this._blurBackgroundParent || this._blurBands.length === 0)
            return;
        const monitor = this._monitor;
        if (!monitor)
            return;

        this._blurBackgroundParent.set_position(monitor.x, monitor.y);
        this._blurBackgroundParent.set_size(monitor.width, 0);

        const panelHeight = Main.panel.height;
        let y = 0;
        for (const {actor, heightFraction} of this._blurBands) {
            const bandHeight = Math.round(panelHeight * heightFraction);
            actor.set_position(0, y);
            actor.set_size(monitor.width, bandHeight);
            y += bandHeight;
        }
    }

    _removeBackdropBlur() {
        for (const [obj, id] of this._blurSignals) {
            try {
                obj.disconnect(id);
            } catch (error) {
                // Actor may already be gone (e.g. monitor unplugged); ignore.
            }
        }
        this._blurSignals = [];

        try {
            Main.panel._leftCorner?.show();
            Main.panel._rightCorner?.show();

            const parent = this._blurBackgroundParent?.get_parent();
            if (parent)
                parent.remove_child(this._blurBackgroundParent);
        } catch (error) {
            console.warn(`[SoleraGlass] Could not remove backdrop blur: ${error}`);
        }

        this._blurBackgroundParent = null;
        this._blurBackground = null;
        this._blurEffect = null;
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
