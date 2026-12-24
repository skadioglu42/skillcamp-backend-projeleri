const path = require('path');
const crypto = require('crypto');
const express = require('express');
const session = require('express-session');
const methodOverride = require('method-override');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

exports.fail = (status, message) => Object.assign(new Error(message), { status });

exports.requireRole = (...roles) => (req, res, next) => {
  if (!req.session.user) return res.redirect('/login');
  if (roles.length && !roles.includes(req.session.user.role)) return res.status(403).send('Yetkiniz yok');
  next();
};

exports.createApp = (signupRole) => {
  const app = express();
  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, '..', 'views'));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use(express.urlencoded({ extended: true }));
  app.use(methodOverride('_method', { methods: ['POST', 'GET'] }));
  app.use(session({
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'strict' },
  }));
  app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
  });

  const signIn = (req, user, done) => req.session.regenerate(err => {
    if (err) return done(err);
    req.session.user = { id: String(user._id), name: user.name, role: user.role };
    done();
  });

  app.get('/register', (req, res) => res.render('register', { error: null }));
  app.post('/register', exports.wrap(async (req, res, next) => {
    const { name, email, password } = req.body;
    try {
      const user = await User.create({ name, email, password, role: signupRole(req.body) });
      signIn(req, user, err => (err ? next(err) : res.redirect('/')));
    } catch (err) {
      if (err.code !== 11000 && err.name !== 'ValidationError') throw err;
      res.status(400).render('register', { error: err.code === 11000 ? 'Bu e-posta kayıtlı' : 'Bilgileri kontrol edin (şifre en az 6 karakter)' });
    }
  }));
  app.get('/login', (req, res) => res.render('login', { error: null }));
  app.post('/login', exports.wrap(async (req, res, next) => {
    const user = await User.findOne({ email: String(req.body.email || '').toLowerCase().trim() });
    if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password))) {
      return res.status(401).render('login', { error: 'E-posta veya şifre hatalı' });
    }
    signIn(req, user, err => (err ? next(err) : res.redirect('/')));
  }));
  app.post('/logout', (req, res) => req.session.destroy(() => res.redirect('/')));
  return app;
};

exports.finish = (app, dbName) => {
  app.use((req, res) => res.status(404).send('Sayfa bulunamadı'));
  app.use((err, req, res, next) => {
    const status = err.status || (err.name === 'CastError' ? 404 : err.name === 'ValidationError' ? 400 : 500);
    res.status(status).send(status === 500 ? 'Sunucu hatası' : err.message);
  });
  app.listenIfMain = main => {
    if (!main) return;
    const mongoose = require('mongoose');
    const port = process.env.PORT || 3000;
    mongoose.connect(process.env.MONGODB_URI || `mongodb://127.0.0.1:27017/${dbName}`)
      .then(() => app.listen(port, () => console.log(`http://localhost:${port}`)));
  };
  return app;
};
