#!/usr/bin/env bash
# Starts an image of the website and checks that every page, and every file of our
# own that a page needs, can be read, and that the Swedish pages in sv/ have the same
# parts and links as the English ones: .github/smoke-test.sh IMAGE
set -euo pipefail
image=${1:?usage: smoke-test.sh IMAGE}
cd "$(dirname "$0")/.."
id=$(docker run --detach --publish 127.0.0.1::80 "$image")
trap 'docker rm --force "$id" >/dev/null' EXIT
url=http://$(docker port "$id" 80)
for _ in $(seq 20); do curl --fail --silent --output /dev/null "$url" && break; sleep 0.5; done

grep --fixed-strings --quiet "Anton" <<<"$(curl --fail --silent --show-error "$url/")"
missing=0 checked=0 pages=(*.html sv/*.html)
curl --fail --silent --output /dev/null "$url/robots.txt"
for page in "${pages[@]}"; do
  grep --fixed-strings --quiet "<loc>https://antonsatt.com/${page%index.html}</loc>" sitemap.xml || { echo "not in sitemap.xml: $page" >&2; missing=1; }
done
for page in "${pages[@]}"; do
  for file in "" $(grep --only-matching --extended-regexp '(src|href|poster)="[^"#?:]+"' "$page" | cut -d'"' -f2 | sort -u); do
    checked=$((checked + 1))
    # curl takes away the ../ in the links from sv/
    curl --fail --silent --head --output /dev/null "$url/$(dirname "$page")/${file:-$(basename "$page")}" || { echo "missing: $file (in $page)" >&2; missing=1; }
  done
done

parts() { grep --only-matching --extended-regexp '<[a-z][a-z0-9]*|(id|src|href)="[^":]*"' "$1" | sed --regexp-extended 's#"(\.\./|sv/)+#"#; s#flags/..#flags/#' | sort; }
for page in *.html; do
  diff <(parts "$page") <(parts "sv/$page") || { echo "not the same parts: $page and sv/$page" >&2; missing=1; }
done
[ "$missing" = 0 ]
echo "$checked files on ${#pages[@]} pages can be read"
