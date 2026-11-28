import re, sys, html
t = open(sys.argv[1], encoding='utf-8', errors='ignore').read()
t = re.sub(r'(?is)<script.*?</script>|<style.*?</style>', ' ', t)
t = re.sub(r'(?s)<[^>]+>', ' ', t)
t = html.unescape(re.sub(r'\s+', ' ', t))
sys.stdout.write(t)
