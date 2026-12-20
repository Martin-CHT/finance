"""Syntax smoke test for production JS and inline scripts (no CDN or cloud needed)."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
import tempfile
class Scripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.active = False
        self.scripts = []
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'script' and not attrs.get('src') and attrs.get('type','text/javascript') in ('text/javascript','application/javascript','module'):
            self.active = True
            self.scripts.append('')
    def handle_data(self,data):
        if self.active: self.scripts[-1] += data
    def handle_endtag(self,tag):
        if tag == 'script': self.active = False
root = Path(__file__).resolve().parents[1]
htmls = [root/'index.html', *sorted((root/'Soubory').glob('*.html')), root/'BTC/index.html']
jss = [root/'sw.js', *root.glob('*.user.js'), *sorted((root/'Soubory').glob('*.js')), *sorted((root/'BTC/js').glob('*.js'))]
errors = []
def check(path,label,script=None):
    if script is not None:
        with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w',encoding='utf-8') as f:
            f.write(script); f.flush()
            result = subprocess.run(['node','--check',f.name],capture_output=True,text=True)
    else:
        # ES modules in BTC also need syntax check under module mode.
        with tempfile.NamedTemporaryFile(suffix='.mjs',mode='w',encoding='utf-8') as f:
            f.write(path.read_text(encoding='utf-8-sig')); f.flush()
            result = subprocess.run(['node','--check',f.name],capture_output=True,text=True)
    if result.returncode:
        errors.append((label,result.stderr))
for h in htmls:
    p=Scripts(); p.feed(h.read_text(encoding='utf-8-sig'))
    for i,script in enumerate(p.scripts,1): check(h,f'{h.relative_to(root)} inline #{i}',script)
for js in jss: check(js, str(js.relative_to(root)))
for label,error in errors: print(label,error)
print(f'Checked {len(htmls)} pages and {len(jss)} JS files, errors: {len(errors)}')
raise SystemExit(bool(errors))
