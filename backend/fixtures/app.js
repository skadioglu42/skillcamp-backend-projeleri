const { createApp, finish, wrap, fail, requireRole } = require('./lib/base');
const Furniture = require('./models/Furniture');

const app = createApp(body => {
  const admin = process.env.ADMIN_EMAIL;
  return admin && String(body.email).toLowerCase().trim() === admin.toLowerCase() ? 'admin' : 'member';
});

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fields = ({ name, category, price, description }) => ({ name, category, price, description });
const find = async id => {
  const item = await Furniture.findById(id);
  if (!item) throw fail(404, 'Mobilya bulunamadı');
  return item;
};

app.get('/', (req, res) => res.render('index'));
app.get('/about', (req, res) => res.render('about'));
app.get('/contact', (req, res) => res.render('contact', { sent: false }));
app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).send('Tüm alanlar zorunlu');
  console.log('İletişim mesajı:', { name, email, message });
  res.render('contact', { sent: true });
});

app.get('/furniture', wrap(async (req, res) => {
  const search = String(req.query.search || '');
  const category = String(req.query.category || '');
  const filter = {};
  if (search) filter.name = new RegExp(escapeRegex(search), 'i');
  if (category) filter.category = category;
  const items = await Furniture.find(filter).sort('category name');
  const categories = await Furniture.distinct('category');
  res.render('furniture', { items, categories, search, category });
}));
app.post('/furniture/:id/reserve', requireRole('member'), wrap(async (req, res) => {
  const item = await Furniture.findOneAndUpdate({ _id: req.params.id, reservedBy: null }, { reservedBy: req.session.user.id });
  if (!item) throw fail(409, 'Bu ürün zaten rezerve edilmiş');
  res.redirect('/furniture');
}));

app.get('/admin', requireRole('admin'), wrap(async (req, res) => res.render('admin', { items: await Furniture.find().populate('reservedBy', 'name') })));
app.post('/admin/furniture', requireRole('admin'), wrap(async (req, res) => {
  await Furniture.create(fields(req.body));
  res.redirect('/admin');
}));
app.get('/admin/furniture/:id/edit', requireRole('admin'), wrap(async (req, res) => res.render('edit', { item: await find(req.params.id) })));
app.put('/admin/furniture/:id', requireRole('admin'), wrap(async (req, res) => {
  const item = await find(req.params.id);
  Object.assign(item, fields(req.body));
  await item.save();
  res.redirect('/admin');
}));
app.delete('/admin/furniture/:id', requireRole('admin'), wrap(async (req, res) => {
  await (await find(req.params.id)).deleteOne();
  res.redirect('/admin');
}));

finish(app, 'fixtures-db').listenIfMain(require.main === module);
module.exports = app;
