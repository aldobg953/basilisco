import sys, re, html
path = sys.argv[1]
codes = sys.argv[2:]
t = open(path, encoding='utf-8', errors='replace').read()
t = re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S)
t = html.unescape(re.sub(r'<[^>]+>', ' ', t))
t = re.sub(r'\s+', ' ', t)
for c in codes:
    for m in re.finditer(re.escape(c), t):
        s = max(0, m.start()-60); e = min(len(t), m.end()+260)
        print(f"[{c}] ...{t[s:e]}...")
        print()
