import sys, pathlib
d = pathlib.Path(__file__).parent
src = d / 'src'
core = (src / 'core.js').read_text()
skins = {'a-metro': ('A', 'Xsolla Player Metro · Game Jam quest'), 'b-gazette': ('B', 'The Player Gazette · Game Jam quest'), 'c-pixel': ('C', 'Pixel Quest Log · Game Jam quest')}
head = {'a-metro': '', 'b-gazette': '', 'c-pixel': '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet">'}
for name, (k, title) in skins.items():
    f = k.lower()
    if not (src / (f + '.css')).exists():
        continue
    html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title>%s<style>%s</style></head><body><div id="app"></div><script>%s</script><script>%s</script></body></html>' % (title, head[name], (src / (f + '.css')).read_text(), core, (src / (f + '.js')).read_text())
    (d / (name + '.html')).write_text(html)
    print('built', name, len(html))
