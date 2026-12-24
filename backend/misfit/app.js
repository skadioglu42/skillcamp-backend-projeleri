const { createApp, finish, wrap, fail, requireRole } = require('./lib/base');
const User = require('./models/User');
const Workout = require('./models/Workout');

const app = createApp(body => (body.role === 'trainer' ? 'trainer' : 'member'));

// Yalnızca antrenmanın sahibi olan eğitmen erişebilir.
const own = async req => {
  const workout = await Workout.findOne({ _id: req.params.id, trainer: req.session.user.id });
  if (!workout) throw fail(404, 'Antrenman bulunamadı');
  return workout;
};

app.get('/', wrap(async (req, res) => res.render('index', { workouts: await Workout.find().populate('trainer', 'name') })));
app.get('/about', (req, res) => res.render('about'));
app.get('/gallery', (req, res) => res.render('gallery'));
app.get('/contact', (req, res) => res.render('contact', { sent: false }));
app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) return res.status(400).send('Tüm alanlar zorunlu');
  console.log('İletişim mesajı:', { name, email, message });
  res.render('contact', { sent: true });
});
app.get('/trainers', wrap(async (req, res) => res.render('trainers', { trainers: await User.find({ role: 'trainer' }) })));
app.get('/trainers/:id', wrap(async (req, res) => {
  const trainer = await User.findOne({ _id: req.params.id, role: 'trainer' });
  if (!trainer) throw fail(404, 'Eğitmen bulunamadı');
  res.render('trainer', { trainer, workouts: await Workout.find({ trainer: trainer._id }) });
}));

app.get('/dashboard', requireRole(), wrap(async (req, res) => {
  const { id, role } = req.session.user;
  const workouts = await Workout.find(role === 'trainer' ? { trainer: id } : { members: id }).populate('members', 'name');
  res.render('dashboard', { workouts });
}));
app.post('/workouts', requireRole('trainer'), wrap(async (req, res) => {
  const { title, description } = req.body;
  await Workout.create({ title, description, trainer: req.session.user.id });
  res.redirect('/dashboard');
}));
app.get('/workouts/:id/edit', requireRole('trainer'), wrap(async (req, res) => res.render('edit', { workout: await own(req) })));
app.put('/workouts/:id', requireRole('trainer'), wrap(async (req, res) => {
  const workout = await own(req);
  workout.title = req.body.title;
  workout.description = req.body.description;
  await workout.save();
  res.redirect('/dashboard');
}));
app.delete('/workouts/:id', requireRole('trainer'), wrap(async (req, res) => {
  await (await own(req)).deleteOne();
  res.redirect('/dashboard');
}));
app.post('/workouts/:id/enroll', requireRole('member'), wrap(async (req, res) => {
  await Workout.findByIdAndUpdate(req.params.id, { $addToSet: { members: req.session.user.id } });
  res.redirect('/dashboard');
}));

finish(app, 'misfit-db').listenIfMain(require.main === module);
module.exports = app;
