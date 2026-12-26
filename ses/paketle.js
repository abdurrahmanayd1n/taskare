// file:// altında fetch olmadığı için sesler JS içine gömülür. Dosya değişince: node ses/paketle.js
const fs = require('node:fs'), web = __dirname + '/../web/';
const b64 = f => fs.readFileSync(__dirname + '/' + f).toString('base64');
const s = Object.fromEntries(fs.readdirSync(__dirname).filter(f => f.endsWith('.mp3')).map(f => [f.slice(0, -4), b64(f)]));
fs.writeFileSync(web + 'sesler.js', '// ses/paketle.js üretir, elle değiştirme\nconst SESLER = ' + JSON.stringify(s, null, 1) + ';\n');
