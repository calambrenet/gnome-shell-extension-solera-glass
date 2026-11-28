# SoleraGlass

Tema y ajuste de barra superior para **GNOME Shell** inspirado en el estilo transparente *Liquid Glass* de **macOS Tahoe**.

Es una extensión **100 % autocontenida**: no requiere *User Themes*, *Blur my Shell* ni ninguna otra extensión de terceros.

## Características

- **Barra superior transparente (estilo Tahoe *Clear*)**: degradado superior de legibilidad (*scrim*) que se funde suavemente con el fondo de pantalla sin línea de corte.
- **Texto e iconos legibles**: sombras nítidas de alto contraste en texto, iconos de estado e indicador de áreas de trabajo.
- **Píldoras *Liquid Glass***: efecto cristal ahumado con borde especular al pasar el ratón o abrir menús del panel.
- **Fecha y hora a la derecha**: reubica el reloj/calendario al extremo derecho de la barra superior (como en macOS) y lo mantiene fijo ahí incluso cuando se añaden nuevos indicadores.

## Compatibilidad

- GNOME Shell **48**, **49**, **50** y **51**.

## Instalación

### Desde código fuente (con `make`)

```bash
git clone https://github.com/calambrenet/gnome-shell-extension-solera-glass.git
cd gnome-shell-extension-solera-glass
make install
```

Después, **cierra sesión y vuelve a entrar** (en Wayland, GNOME Shell detecta extensiones locales nuevas al iniciar sesión) y actívala con:

```bash
gnome-extensions enable solera-glass@soleralinux.org
```

### Empaquetar `.zip` distribuible

```bash
make zip
```

### Desinstalar

```bash
make uninstall
```

## Estructura del proyecto

- `metadata.json`: metadatos de la extensión y versiones compatibles de GNOME Shell.
- `extension.js`: lógica de posicionamiento del bloque de fecha/hora en `#panelRight`.
- `stylesheet.css`: hoja de estilos del tema (`#panel`, píldoras *Liquid Glass*, sombras y estados).
- `Makefile`: utilidades para instalar, desinstalar y generar el paquete `.zip`.

## Licencia

Distribuido bajo licencia **GPL-2.0-or-later**. Consulta [LICENSE](LICENSE) para más detalles.
