const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const fileUpload = require('express-fileupload');
const items = require('./controllers/itemController');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({ limits: { fileSize: 5 * 1024 * 1024 }, abortOnLimit: true }));
app.use(methodOverride('_method', { methods: ['POST', 'GET'] }));

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

app.get('/', wrap(items.list));
app.get('/add', items.addForm);
app.post('/items', wrap(items.create));
app.get('/items/:id', wrap(items.show));
app.get('/items/:id/edit', wrap(items.editForm));
app.put('/items/:id', wrap(items.update));
app.delete('/items/:id', wrap(items.remove));
app.get('/about', (req, res) => res.render('about'));

app.use((req, res) => res.status(404).send('Sayfa bulunamadı'));
app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'CastError' ? 404 : err.name === 'ValidationError' ? 400 : 500);
  res.status(status).send(status === 500 ? 'Sunucu hatası' : err.message);
});

if (require.main === module) {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pcat-db';
  const port = process.env.PORT || 3000;
  mongoose.connect(uri).then(() => app.listen(port, () => console.log(`http://localhost:${port}`)));
}

module.exports = app;
