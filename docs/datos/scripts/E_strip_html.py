import html, re, sys
src, dst = sys.argv[1], sys.argv[2]
raw = open(src, encoding="utf-8", errors="replace").read()
raw = re.sub(r"(?is)<(script|style|noscript).*?</\1>", " ", raw)
txt = re.sub(r"(?s)<[^>]+>", " ", raw)
txt = html.unescape(txt)
txt = re.sub(r"[ \t\r\f\v]+", " ", txt)
txt = re.sub(r"\n\s*\n+", "\n", txt)
open(dst, "w", encoding="utf-8").write(txt)
print(len(txt))
