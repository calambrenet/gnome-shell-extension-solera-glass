UUID := solera-glass@soleralinux.org
INSTALL_DIR := $(HOME)/.local/share/gnome-shell/extensions/$(UUID)
BUNDLE := $(UUID).shell-extension.zip
FILES := metadata.json extension.js stylesheet.css

.PHONY: install uninstall zip clean

install:
	@mkdir -p "$(INSTALL_DIR)"
	@cp -v $(FILES) "$(INSTALL_DIR)/"
	@echo ""
	@echo "Instalado en $(INSTALL_DIR)"
	@echo "En Wayland, cierra sesión y vuelve a entrar si es la primera vez, luego ejecuta:"
	@echo "  gnome-extensions enable $(UUID)"

uninstall:
	@gnome-extensions disable "$(UUID)" 2>/dev/null || true
	@rm -rf "$(INSTALL_DIR)"
	@echo "Desinstalado $(UUID)"

zip:
	@rm -f "$(BUNDLE)"
	@zip -j "$(BUNDLE)" $(FILES)
	@echo "Generado $(BUNDLE)"

clean:
	@rm -f "$(BUNDLE)"
