import fs from 'fs';
const js = fs.readdirSync('src').filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync('src/' + f, 'utf8')).join('\n'), h = fs.readFileSync('src/page.html', 'utf8');
fs.writeFileSync('index.html', h.replace('/*SRC*/', () => "'use strict';{\n" + js + '\n}')); fs.writeFileSync('test.html', h.replace('/*SRC*/', () => js + '\nwindow.__e=s=>eval(s);').replace('<head>', '<head><script>window.__test=1</script>'));
console.log(js.length);
// Bản đưa lên Render
fs.mkdirSync('web', { recursive: true }); fs.writeFileSync('web/index.html', fs.readFileSync('index.html', 'utf8').replace('<head>', () => '<head><script>window.__web=1</script><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mộc Farm"><link rel="apple-touch-icon" href="icon.png"><link rel="icon" href="icon.png">'));
