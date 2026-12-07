"""Inline styles.css, data/*.js and app.js into dist/study-app.html (one self-contained file)."""
from pathlib import Path
root = Path(__file__).parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "styles.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="styles.css">', f"<style>\n{css}</style>")
for src in ["data/log.js", "data/tests.js", "app.js"]:
    js = (root / src).read_text(encoding="utf-8")
    html = html.replace(f'<script src="{src}"></script>', f"<script>\n{js}</script>")
out = root / "dist" / "study-app.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(f"Wrote {out} ({out.stat().st_size // 1024} KB)")
