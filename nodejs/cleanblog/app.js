const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const methodOverride = require('method-override');
const posts = require('./controllers/postController');
const pages = require('./controllers/pageController');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method', { methods: ['POST', 'GET'] }));

app.get('/', posts.list);
app.get('/about', pages.about);
app.get('/add_post', pages.addPost);
app.post('/posts', posts.create);
app.get('/posts/:id', posts.show);
app.get('/posts/:id/edit', posts.edit);
app.put('/posts/:id', posts.update);
app.delete('/posts/:id', posts.remove);

app.use((req, res) => res.status(404).send('Sayfa bulunamadı'));
app.use((err, req, res, next) => {
  const status = err.name === 'CastError' ? 404 : err.name === 'ValidationError' ? 400 : 500;
  res.status(status).send(status === 500 ? 'Sunucu hatası' : err.message);
});

if (require.main === module) {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cleanblog-test-db';
  const port = process.env.PORT || 3000;
  mongoose.connect(uri).then(() => app.listen(port, () => console.log(`http://localhost:${port}`)));
}

module.exports = app;
