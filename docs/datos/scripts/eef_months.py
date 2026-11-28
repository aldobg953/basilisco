import re, sys
for p in sys.argv[1:]:
    t = open(p.replace('.html','.txt').replace('p_','t_'), encoding='utf-8', errors='ignore').read()
    m = re.search(r'who did not\.\s*([+\-−]?\s?[0-9]+) months', t)
    h = re.search(r'(High|Moderate|Low|No|Unclear|Very low|Negative)[^.]{0,20}impact for [a-z ]+ cost based on [a-z ]+ evidence', t)
    print(p, '|', m.group(1) if m else 'NO', '|', h.group(0) if h else 'NO-HEAD')
