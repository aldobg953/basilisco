import re, sys, subprocess
for path in sys.argv[1:]:
    raw = open(path, encoding='utf-8', errors='ignore').read()
    t = subprocess.run(['python3','-I','/home/jorge/.t3/scratch/2026-11-28-busca-y-entregame-todos-los-98c90a27/scripts/strip_html.py',path],capture_output=True,text=True).stdout
    head = re.search(r'[A-Za-z ,’\-]{0,40}impact for [a-z ]{0,25}cost based on [a-z ]{0,25}evidence', t)
    studies = re.search(r'([0-9]+) studies were identified', t)
    months = re.findall(r'\+ ?([0-9]+) months', t)
    cost = re.search(r'(?i)average cost[^.]{0,80}', t)
    print('##', path.split('/')[-1])
    print('  headline:', head.group(0)[-120:] if head else None)
    print('  studies:', studies.group(1) if studies else None, '| months (+N, primeras):', sorted(set(months))[:6])
    print('  cost:', cost.group(0)[:120] if cost else None)
