const http = require('http');

const pages = { '/': 'index', '/hakkimda': 'hakkımda', '/iletisim': 'iletişim' };

const server = http.createServer((req, res) => {
  const page = pages[req.url];
  res.writeHead(page ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(page ? `<h2>${page} sayfasına hoşgeldiniz</h2>` : '<h2>Sayfa bulunamadı</h2>');
});

server.listen(5000, () => console.log('http://localhost:5000'));
