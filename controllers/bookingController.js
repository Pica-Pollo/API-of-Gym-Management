const { Booking, User, GymClass } = require('../models');
const AppError = require('../utils/AppError');

const includeModels = [
  { model: User, as: 'user', attributes: { exclude: ['password'] } },
  { model: GymClass, as: 'gymClass' },
];

const getAll = async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
  const bookings = await Booking.findAll({ where, include: includeModels, order: [['bookedAt', 'DESC']] });
  res.status(200).json({ success: true, results: bookings.length, data: { bookings } });
};

const getById = async (req, res, next) => {
  const booking = await Booking.findByPk(req.params.id, { include: includeModels });
  if (!booking) return next(new AppError('Reserva no encontrada', 404));
  if (req.user.role !== 'admin' && booking.userId !== req.user.id) return next(new AppError('No puedes consultar esta reserva', 403));
  res.status(200).json({ success: true, data: { booking } });
};

const create = async (req, res, next) => {
  const gymClass = await GymClass.findByPk(req.body.classId);
  if (!gymClass) return next(new AppError('Clase no encontrada', 404));
  if (gymClass.status !== 'scheduled') return next(new AppError('Solo puedes reservar clases programadas', 409));
  if (new Date(gymClass.startAt) <= new Date()) return next(new AppError('No puedes reservar una clase que ya comenzó', 409));
  const confirmed = await Booking.count({ where: { classId: gymClass.id, status: 'confirmed' } });
  if (confirmed >= gymClass.capacity) return next(new AppError('La clase está llena', 409));
  const booking = await Booking.create({ userId: req.user.id, classId: gymClass.id });
  const result = await Booking.findByPk(booking.id, { include: includeModels });
  res.status(201).json({ success: true, data: { booking: result } });
};

const update = async (req, res, next) => {
  const booking = await Booking.findByPk(req.params.id, { include: [{ model: GymClass, as: 'gymClass' }] });
  if (!booking) return next(new AppError('Reserva no encontrada', 404));
  if (req.user.role !== 'admin' && booking.userId !== req.user.id) return next(new AppError('No puedes modificar esta reserva', 403));
  if (req.body.status === 'confirmed' && booking.status !== 'confirmed') {
    const confirmed = await Booking.count({ where: { classId: booking.classId, status: 'confirmed' } });
    if (confirmed >= booking.gymClass.capacity) return next(new AppError('La clase está llena', 409));
  }
  await booking.update({ status: req.body.status });
  const result = await Booking.findByPk(booking.id, { include: includeModels });
  res.status(200).json({ success: true, data: { booking: result } });
};

const remove = async (req, res, next) => {
  const booking = await Booking.findByPk(req.params.id);
  if (!booking) return next(new AppError('Reserva no encontrada', 404));
  if (req.user.role !== 'admin' && booking.userId !== req.user.id) return next(new AppError('No puedes cancelar esta reserva', 403));
  await booking.destroy();
  res.status(204).send();
};

module.exports = { getAll, getById, create, update, remove };
