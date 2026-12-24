const Post = require('../models/Post');

const notFound = res => res.status(404).send('Yazı bulunamadı');

exports.list = async (req, res) => {
  const posts = await Post.find().sort('-dateCreated');
  res.render('index', { posts });
};

exports.create = async (req, res) => {
  const { title, detail } = req.body;
  await Post.create({ title, detail });
  res.redirect('/');
};

exports.show = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return notFound(res);
    res.render('post', { post });
  } catch (err) {
    next(err);
  }
};

exports.edit = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return notFound(res);
    res.render('edit', { post });
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { title, detail } = req.body;
    const post = await Post.findByIdAndUpdate(req.params.id, { title, detail }, { runValidators: true });
    if (!post) return notFound(res);
    res.redirect(`/posts/${post._id}`);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};
