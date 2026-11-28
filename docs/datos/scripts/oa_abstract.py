import json, sys
d = json.load(open(sys.argv[1]))
print(d.get("display_name"), d.get("publication_year"), d.get("publication_date"), d.get("type"))
print(json.dumps(d.get("biblio"), ensure_ascii=False))
print("DOI:", d.get("doi"))
inv = d.get("abstract_inverted_index") or {}
words = {}
for w, pos in inv.items():
    for p in pos:
        words[p] = w
print(" ".join(words[i] for i in sorted(words))[:3000])
