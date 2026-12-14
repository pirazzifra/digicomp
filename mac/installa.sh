#!/bin/bash
# Digi Comp per Mac: scarica l'ultima versione, costruisce l'app e la mette in Applicazioni.
# La prima volta aggiunge il comando "digicomp" al Terminale; dopo basta scrivere: digicomp
set -e
SRC="$HOME/.digicomp-src"
echo "== Digi Comp: scarico l'ultima versione"
if [ -d "$SRC/.git" ]; then git -C "$SRC" fetch -q --depth 1 origin main && git -C "$SRC" reset -q --hard origin/main
else rm -rf "$SRC"; git clone -q --depth 1 https://github.com/pirazzifra/digicomp "$SRC"; fi
cd "$SRC/mac"
echo "== Costruisco l'app (la prima volta ci mette qualche minuto)"
npm install --no-audit --no-fund --loglevel=error
npm run dist --silent
APP="$(ls -d dist/mac-arm64/*.app 2>/dev/null | head -1)"
[ -n "$APP" ] || { echo "Errore: app non trovata in dist/"; exit 1; }
osascript -e 'quit app "Digi Comp"' >/dev/null 2>&1 || true
rm -rf "/Applications/Digi Comp.app"
cp -R "$APP" "/Applications/Digi Comp.app"
xattr -cr "/Applications/Digi Comp.app" 2>/dev/null || true
for RC in "$HOME/.zshrc" "$HOME/.bash_profile"; do
  [ -f "$RC" ] || [ "$RC" = "$HOME/.zshrc" ] || continue
  grep -q "alias digicomp=" "$RC" 2>/dev/null || echo "alias digicomp='bash \$HOME/.digicomp-src/mac/installa.sh'" >> "$RC"
done
echo "== Fatto: Digi Comp $(node -p "require('./package.json').version") è in Applicazioni"
open "/Applications/Digi Comp.app"
