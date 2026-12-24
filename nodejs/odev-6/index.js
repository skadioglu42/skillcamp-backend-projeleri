const Koa = require('koa');

const app = new Koa();
const pages = { '/': 'index', '/hakkimda': 'hakkımda', '/iletisim': 'iletişim' };

app.use(ctx => {
  const page = pages[ctx.path];
  if (!page) return; // Koa 404 döner
  ctx.type = 'html';
  ctx.body = `<h1>${page} sayfasına hoşgeldiniz</h1>`;
});

app.listen(3000, () => console.log('http://localhost:3000'));
