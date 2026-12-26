#!/bin/sh
# Concatenate src/ into one self-contained index.html
cd "$(dirname "$0")"
# Slides player (slides.html, slides/<id>.js) and the per-chapter index the handbook reads
python3 tools/make_slides.py || exit 1
JS="src/core.js src/labs-a.js src/labs-b.js src/labs-c.js $(ls src/labs-m*.js 2>/dev/null) src/ch-intro.js $(ls src/sub-m*.js 2>/dev/null) $(ls src/stage-*.js 2>/dev/null) src/job-history.js src/practice.js src/desk.js slides-index.js src/tail.js"
{
  cat src/head.html
  echo '<script>'
  for f in $JS; do sed 's#</script#<\\/script#g' "$f"; echo; done
  echo '</script>'
} > index.html
# Local preview copy with the charset/viewport the artifact skeleton adds at publish time
{ echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px -apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>'; cat index.html; } > preview.html

# Static site bundle for GitHub Pages: dist/ holds a complete document (charset, viewport, og tags),
# relative paths only, so it works under /<repo>/ on github.io. Unlike index.html above, dist/ is split:
# the page loads a small app.js, and tools/split_site.js writes each article to its own file.
rm -rf dist
mkdir -p dist/slides
cp slides.html dist/slides.html
cp slides/*.js dist/slides/
: > dist/.nojekyll
{
  echo '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light dark">'
  echo '<meta name="description" content="面向零基础工程师的 Web3 学习站：31 个模块、336 篇文章、60 个交互实验、75 个岗位面试指导与 1053 道面试题，边读边做，记录进度。">'
  echo '<meta property="og:type" content="website"><meta property="og:title" content="Web3 101 学习站"><meta property="og:description" content="31 个模块、336 篇文章、60 个交互实验，从私钥、合约到 DeFi、钱包、工程实践与求职面试。">'
  echo '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Crect width=%2732%27 height=%2732%27 rx=%277%27 fill=%27%230a7a69%27/%3E%3Cpath d=%27M16 6l9 5.2v9.6L16 26l-9-5.2v-9.6z%27 fill=%27none%27 stroke=%27%23fff%27 stroke-width=%272%27/%3E%3C/svg%3E">'
  echo '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px -apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>'
  cat src/head.html
  echo '<!--APP--></body></html>'
} > dist/index.html
node tools/split_site.js $(echo $JS | sed 's# src/tail.js##') || exit 1
# GitHub Pages serves this for unknown paths; the handbook is a single page, so go back home
cat > dist/404.html <<'HTML'
<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Web3 101 学习手册</title><script>location.replace('./')</script></head><body><p>正在返回 <a href="./">Web3 101 学习手册</a>…</p></body></html>
HTML
echo "site: dist/ ($(du -sh dist | cut -f1)) — index.html, slides.html, $(ls dist/slides | wc -l | tr -d ' ') slide decks"
