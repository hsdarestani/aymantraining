"""Write an offline review alongside the unmodified device screenshots."""
from html import escape
from pathlib import Path
import os
import sys

platform = sys.argv[1]
assert platform in ('android','ios')
label = 'Android' if platform=='android' else 'iOS Simulator'
out = Path('screens')
out.mkdir(exist_ok=True)
root = Path(__file__).resolve().parents[2]
cases = (root/'docs/native-review/cases.txt').read_text().splitlines()
sections, index, seen = [], [], set()
pairs = 0

def figure(phase, title, name):
    file = out/phase/(name+'.png')
    if not file.exists():
        return '<figure>Capture unavailable</figure>', False
    if not file.read_bytes().startswith(b'\x89PNG'):
        raise ValueError(f'Bad capture: {file}')
    src = file.relative_to(out)
    return (f'<figure><figcaption>{phase.title()}</figcaption>'
            f'<a href="{src}"><img loading="lazy" src="{src}" alt="{phase} {title}"></a></figure>', True)

for number, case in enumerate(cases,1):
    name,title,route,change,check = map(escape, case.split('|'))
    assert name not in seen
    seen.add(name)
    route = route.replace('@','(tabs)/')
    before,b = figure('before',title,name)
    after,a = figure('after',title,name)
    pairs += int(a and b)
    result = 'Both PNGs captured' if a and b else 'Incomplete capture'
    index.append(f'<a href="#{name}">{number:02} · {title}</a>')
    sections.append(f"""
    <section id="{name}">
      <small>{number:02} / {len(cases)} &nbsp; · &nbsp; {route}</small>
      <h2>{title}</h2>
      <div class="pair">{before}{after}</div>
      <p>{change}</p>
      <footer>{result}. Functional test still open · {check}.</footer>
      <a href="#top">All screens</a>
    </section>""")

commit = escape(os.getenv('GITHUB_SHA','local')[:12])
html = f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>BE DIFFERENT · {label} review</title>
<style>
*{{box-sizing:border-box}}html{{background:#0d0f10;color:#f4f5ef;font:16px/1.5 system-ui,sans-serif}}
body{{margin:0 auto;padding:24px 16px 96px;max-width:980px}}h1,h2{{letter-spacing:-.04em;line-height:1.13}}
h1{{font-size:clamp(34px,6vw,65px)}}h2{{font-size:clamp(27px,4vw,36px);margin:8px 0 20px}}
p,footer{{max-width:70ch}}a,small,figcaption{{color:#d4ff00}}small,figcaption{{font-weight:700;letter-spacing:.04em}}
nav{{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px 20px;margin-top:30px}}
nav a{{font-size:14px;text-decoration:none;padding:6px;border-bottom:1px solid #343838}}
section{{margin-top:42px;padding-top:24px;border-top:1px solid #454947}}.pair{{display:grid;grid-template-columns:1fr 1fr;gap:14px}}
figure{{margin:0}}img{{display:block;width:100%;height:auto;max-width:350px}}figcaption{{padding-bottom:10px}}footer{{color:#bec6ca;margin:10px 0}}
</style>
<body id="top"><small>BE DIFFERENT &nbsp; / &nbsp; {label} &nbsp; / &nbsp; {commit}</small>
<h1>Native screen comparison</h1>
<p>{pairs} of {len(cases)} pairs captured across 40 phone routes. Open an image to inspect the full original.</p>
<p>The comparison replays build 31 source and the review revision on a native device runtime with identical isolated test responses. These baseline replays were captured after development. No live accounts or payments were tested. A pair records appearance, not successful interaction.</p>
<p>Internal screens replace a four-control dock and a 13-destination menu with one back control. The example workout initially shows three set editors instead of nine. Recent activity opens with at most three rows instead of eight.</p>
<nav>{''.join(index)}</nav>{''.join(sections)}</body></html>"""
(out/'index.html').write_text(html)
print(f'{pairs}/{len(cases)} {label} screen pairs')
if pairs != len(cases):
    raise SystemExit('Missing native screenshots')
