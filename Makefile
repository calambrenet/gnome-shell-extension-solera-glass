UUID := solera-glass@soleralinux.org
INSTALL_DIR := $(HOME)/.local/share/gnome-shell/extensions/$(UUID)
BUNDLE := $(UUID).shell-extension.zip
FILES := metadata.json extension.js stylesheet.css

.PHONY: install uninstall zip clean

install:
	@mkdir -p "$(INSTALL_DIR)"
	@cp -v $(FILES) "$(INSTALL_DIR)/"
	@echo ""
	@echo "Installed to $(INSTALL_DIR)"
	@echo "On Wayland, log out and log back in if installing for the first time, then run:"
	@echo "  gnome-extensions enable $(UUID)"

uninstall:
	@gnome-extensions disable "$(UUID)" 2>/dev/null || true
	@rm -rf "$(INSTALL_DIR)"
	@echo "Uninstalled $(UUID)"

zip:
	@rm -f "$(BUNDLE)"
	@zip -j "$(BUNDLE)" $(FILES)
	@echo "Created $(BUNDLE)"

clean:
	@rm -f "$(BUNDLE)"
