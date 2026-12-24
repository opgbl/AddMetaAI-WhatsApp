#!/data/data/com.termux/files/usr/bin/bash
cd "$(dirname "$0")" || exit 1

if [ -z "$APP_LANG" ]; then
  APP_LANG=$(getprop persist.sys.locale 2>/dev/null)
  [ -n "$APP_LANG" ] || APP_LANG=$(getprop ro.product.locale 2>/dev/null)
  [ -n "$APP_LANG" ] || APP_LANG=${LC_ALL:-$LANG}
fi
export APP_LANG

say() {
  case "$APP_LANG" in
    es*) echo "$1" ;;
    *) echo "$2" ;;
  esac
}

if [ -n "$PREFIX" ] && [ "${PREFIX#*com.termux}" != "$PREFIX" ]; then
  HERE=$(pwd -P)
  case "$HERE" in
    /storage/*|/sdcard/*|/mnt/*)
      DEST="$HOME/$(basename "$HERE")"
      if [ -e "$DEST" ]; then
        say "Ya existe $DEST. Usa: cd $DEST && bash start.sh" "$DEST already exists. Use: cd $DEST && bash start.sh"
        exit 1
      fi
      TMP=$(mktemp -d "$HOME/.botreacciones.XXXXXX") || { say "No se pudo copiar la carpeta." "Could not copy the folder."; exit 1; }
      cp -r . "$TMP"/ && rm -rf "$TMP/node_modules" && mv "$TMP" "$DEST" || { rm -rf "$TMP"; say "No se pudo copiar la carpeta." "Could not copy the folder."; exit 1; }
      rm -rf "$HERE/baileys_auth_info" || say "Aviso: borra a mano $HERE/baileys_auth_info" "Warning: delete $HERE/baileys_auth_info yourself"
      say "Se copió a $DEST. Ábrelo siempre desde ahí; ya puedes borrar $HERE" "Copied to $DEST. Always open it from there; you can now delete $HERE"
      exec bash "$DEST/start.sh"
      ;;
  esac
  command -v node >/dev/null || pkg install -y nodejs-lts || { say "No se pudo instalar Node.js." "Could not install Node.js."; exit 1; }
  command -v termux-wake-lock >/dev/null && termux-wake-lock
else
  command -v node >/dev/null || { say "Falta Node.js 22 o más nuevo." "Node.js 22 or newer is missing."; exit 1; }
fi

if [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  say "Se necesita Node.js 22 o más nuevo." "Node.js 22 or newer is required."
  exit 1
fi

MISSING=$(node lib/deps.js)
if [ -n "$MISSING" ]; then
  say "Instalando dependencias..." "Installing dependencies..."
  npm install --omit=dev --no-audit --no-fund || { say "No se pudieron instalar las dependencias." "Could not install the dependencies."; exit 1; }
fi

exec node index.js
