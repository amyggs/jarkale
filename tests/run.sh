#!/usr/bin/env bash
# Järkäle tracking – regressiotestit. Käyttö: tests/run.sh [testi.js ...]
# Vaatii: node, playwright (npm i playwright) ja Chromium. CHROMIUM_PATH ohittaa selaimen polun.
# Pilottitesti (test-news.js) tarvitsee jarkale-pilotti-repon sisarkansioksi (../jarkale-pilotti).
set -u
# Testit luovat päivämääriä toISOString():lla (UTC). Ajetaan UTC-ajassa, ettei puolenyön ja kolmen välillä (Suomen aikaa) tule vääriä hälytyksiä.
export TZ=UTC
cd "$(dirname "$0")/.."
ROOT=$(pwd); TMP=$(mktemp -d); trap 'kill $P1 $P2 2>/dev/null; rm -rf "$TMP"' EXIT
mkdir -p "$TMP/new/jarkale-pilotti" "$TMP/old"
cp index.html sw.js manifest.webmanifest *.png "$TMP/new/"; cp -r fonts "$TMP/new/fonts"
[ -f ../jarkale-pilotti/index.html ] && cp ../jarkale-pilotti/index.html "$TMP/new/jarkale-pilotti/index.html"
# Vertailuversio (v2.9.3) PT-viennin taaksepäinyhteensopivuustestiin (test-r1.js)
git show 46c3ab1:index.html > "$TMP/old/index.html"
(cd "$TMP/new" && exec python3 -m http.server 8765 >/dev/null 2>&1) & P1=$!
(cd "$TMP/old" && exec python3 -m http.server 8766 >/dev/null 2>&1) & P2=$!
sleep 1
TESTS=("$@"); [ ${#TESTS[@]} -eq 0 ] && TESTS=(test-gym.js test-sync.js test-r1.js test-delete.js test-haptics.js test-news.js test-exmeta.js test-safety.js test-fonts.js test-restore.js test-onboarding.js test-gymonly.js test-effort.js test-gymsettings.js test-backup.js test-setrow.js test-swap.js test-sumwrap.js test-swipereset.js test-settings.js test-polish.js test-import.js test-ownlevel.js test-strongtext.js test-trainfirst.js test-hevy.js test-progtext.js test-extras.js test-archive.js test-themes.js test-wrap.js test-month.js test-ios.js test-taps.js test-e1cap.js test-chartrange.js test-hold.js test-trainsec.js test-move.js test-feedback.js test-layout.js test-multiprog.js test-exsug.js test-survey.js test-exmerge.js test-share.js test-prevhist.js test-textscale.js test-roundtrip.js test-syncconcurrent.js test-freesession.js test-measdraft.js test-photos.js test-trendsparse.js test-trendreliab.js test-logfit.js test-finish.js test-diet.js test-dietplan.js test-histfilter.js test-aiprogram.js test-gymnav.js)
FAIL=0; SUMMARY=""
for t in "${TESTS[@]}"; do
  if [ "$t" = test-news.js ] && [ ! -f "$TMP/new/jarkale-pilotti/index.html" ]; then echo "$t: ohitettu (ei ../jarkale-pilotti)"; continue; fi
  OUT=$(node "tests/$t" 2>&1); [ -n "${DEBUG:-}" ] && echo "$OUT" | tail -15; RES=$(echo "$OUT" | grep -E "läpi$" | tail -1)
  echo "$t: ${RES:-KAATUI}"; echo "$OUT" | grep -E "✗|^      " # sisennetyt rivit: epäonnistumisen yksityiskohdat
  if echo "$OUT" | grep -q "✗" || [ -z "$RES" ]; then
    FAIL=1
    # GitHub Actions: epäonnistunut testi huomautukseksi (näkyy myös rajapinnasta, toisin kuin loki)
    if [ -n "${GITHUB_ACTIONS:-}" ]; then
      MSG=$( { echo "$OUT" | grep -E "✗|^      " || echo "$OUT" | tail -5; } | head -12 | tr '\n' ' ' | sed 's/%/%25/g')
      echo "::error title=$t ${RES:-KAATUI}::$MSG"
    fi
  fi
  SUMMARY="$SUMMARY$t ${RES:-KAATUI}; "
done
[ -n "${GITHUB_ACTIONS:-}" ] && echo "::notice title=Testit $([ $FAIL = 0 ] && echo läpi || echo EPÄONNISTUI)::$SUMMARY"
exit $FAIL
