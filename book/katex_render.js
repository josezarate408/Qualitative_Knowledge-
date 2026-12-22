// stdin: JSON [[tex, display], ...] -> stdout: JSON [html, ...]
const katex = require('katex');
let s = ''; process.stdin.on('data', d => s += d).on('end', () => {
  const items = JSON.parse(s), bad = [];
  const out = items.map(([t, d]) => { try { return katex.renderToString(t, { displayMode: d, throwOnError: true, output: 'html' }); } catch (e) { bad.push(t + ' :: ' + e.message.slice(0, 80)); return katex.renderToString(t, { displayMode: d, throwOnError: false, output: 'html' }); } });
  if (bad.length) process.stderr.write('KATEX ERRORS:\n' + bad.join('\n') + '\n');
  process.stdout.write(JSON.stringify(out));
});
