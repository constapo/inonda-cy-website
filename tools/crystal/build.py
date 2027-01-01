import re
from pathlib import Path
s=Path('src.css').read_text()
R={'lat':'U+0000-00FF,U+0102-0103,U+0131,U+0152-0153,U+0218-021B,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2713','gr':'U+0370-03FF,U+1F00-1FFF','cy':'U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116'}
F=''.join(f'@font-face{{font-family:"{n}";font-weight:{w};font-display:swap;src:url(fonts/{f}-{k}.woff) format("woff");unicode-range:{r}}}\n' for n,w,f in [('Inonda Sans','400 500','inter-regular'),('Inonda Sans','600 800','inter-semibold'),('Inonda Display','200 400','interdisplay-light'),('Inonda Display','500 800','interdisplay-semibold')] for k,r in R.items())
s=s.replace('FONTS\n',F).replace('EXTRA\n',Path('extra.css').read_text() if Path('extra.css').exists() else '')
out=[]
for line in s.split('\n'):
    if line.startswith('@font-face') or line.startswith('/*') and line.endswith('*/'): out.append(line); continue
    for a,b in (('B','body[data-inonda-site]'),('O','body[data-inonda-site=org]'),('S','body[data-inonda-site=site]'),('H','body[data-inonda-site=homes]')):
        line=re.sub(r'(?<![\w#.\-"\[=+])'+a+r'(?=[ {>.,:]|$)(?!\.\d)',b,line)
    out.append(line)
t='\n'.join(out); c=re.sub(r'/\*.*?\*/','',t,flags=re.S); assert c.count('{')==c.count('}'),(c.count('{'),c.count('}'))
Path('inonda-crystal.css').write_text(t); print(len(t))
