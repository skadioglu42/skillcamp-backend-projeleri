const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const Item = require('../models/Item');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
const PER_PAGE = 6;

const saveImage = async file => {
  const ext = path.extname(file.name).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
    const err = new Error('Yalnızca görsel dosyası yüklenebilir');
    err.status = 400;
    throw err;
  }
  fs.mkdirSync(uploadDir, { recursive: true });
  const name = crypto.randomUUID() + ext;
  await file.mv(path.join(uploadDir, name));
  return `/uploads/${name}`;
};

const removeImage = image => fs.rmSync(path.join(__dirname, '..', 'public', image), { force: true });

const find = async id => {
  const item = await Item.findById(id);
  if (!item) {
    const err = new Error('Kayıt bulunamadı');
    err.status = 404;
    throw err;
  }
  return item;
};

exports.list = async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const total = await Item.countDocuments();
  const items = await Item.find().sort('-dateCreated').skip((page - 1) * PER_PAGE).limit(PER_PAGE);
  res.render('index', { items, page, pages: Math.ceil(total / PER_PAGE) });
};
exports.addForm = (req, res) => res.render('form', { item: null });
exports.create = async (req, res) => {
  const { title, description } = req.body;
  if (!req.files?.image) return res.status(400).send('Görsel zorunlu');
  const image = await saveImage(req.files.image);
  await Item.create({ title, description, image });
  res.redirect('/');
};
exports.show = async (req, res) => res.render('show', { item: await find(req.params.id) });
exports.editForm = async (req, res) => res.render('form', { item: await find(req.params.id) });
exports.update = async (req, res) => {
  const item = await find(req.params.id);
  item.title = req.body.title;
  item.description = req.body.description;
  if (req.files?.image) {
    const image = await saveImage(req.files.image);
    removeImage(item.image);
    item.image = image;
  }
  await item.save();
  res.redirect(`/items/${item._id}`);
};
exports.remove = async (req, res) => {
  const item = await find(req.params.id);
  removeImage(item.image);
  await item.deleteOne();
  res.redirect('/');
};
