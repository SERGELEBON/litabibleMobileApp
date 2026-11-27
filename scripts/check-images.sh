#!/usr/bin/env bash
# Vérifie que le contenu de chaque image correspond à son extension.
# Un JPEG nommé .png passe dans Expo Go mais casse le build release Android (AAPT).
set -euo pipefail
status=0
while IFS= read -r -d '' f; do
  mime=$(file -b --mime-type "$f")
  case "${f##*.}/$mime" in
    png/image/png | jpg/image/jpeg | jpeg/image/jpeg | webp/image/webp | gif/image/gif) ;;
    *) echo "::error file=$f::contenu $mime incompatible avec l'extension .${f##*.}"; status=1 ;;
  esac
done < <(find apps packages -path '*/node_modules' -prune -o -path '*/android' -prune -o -path '*/ios' -prune -o \
  -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' -o -iname '*.gif' \) -print0)
exit $status
