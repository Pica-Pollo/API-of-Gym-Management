const { GymClass, Booking } = require('../models');
const AppError = require('../utils/AppError');

const assertDates = (startAt, endAt) => {
  if (new Date(startAt) >= new Date(endAt)) throw new AppError('endAt debe ser posterior a startAt', 400);
};

const getAll = async (req, res) => {
  const classes = await GymClass.findAll({
    include: [{ model: Booking, as: 'bookings', attributes: ['id', 'status'] }],
    order: [['startAt', 'ASC']],
  });
  res.status(200).json({ success: true, results: classes.length, data: { classes } });
};

const getById = async (req, res, next) => {
  const gymClass = await GymClass.findByPk(req.params.id, {
    include: [{ model: Booking, as: 'bookings', attributes: ['id', 'status'] }],
  });
  if (!gymClass) return next(new AppError('Clase no encontrada', 404));
  res.status(200).json({ success: true, data: { class: gymClass } });
};

const create = async (req, res) => {
  assertDates(req.body.startAt, req.body.endAt);
  const gymClass = await GymClass.create(req.body);
  res.status(201).json({ success: true, data: { class: gymClass } });
};

const update = async (req, res, next) => {
  const gymClass = await GymClass.findByPk(req.params.id);
  if (!gymClass) return next(new AppError('Clase no encontrada', 404));
  const startAt = req.body.startAt || gymClass.startAt;
  const endAt = req.body.endAt || gymClass.endAt;
  assertDates(startAt, endAt);
  if (req.body.capacity) {
    const confirmed = await Booking.count({ where: { classId: gymClass.id, status: 'confirmed' } });
    if (req.body.capacity < confirmed) return next(new AppError('La capacidad no puede ser menor que las reservas confirmadas', 409));
  }
  await gymClass.update(req.body);
  res.status(200).json({ success: true, data: { class: gymClass } });
};

const remove = async (req, res, next) => {
  const gymClass = await GymClass.findByPk(req.params.id);
  if (!gymClass) return next(new AppError('Clase no encontrada', 404));
  const bookings = await Booking.count({ where: { classId: gymClass.id } });
  if (bookings > 0) return next(new AppError('No puedes eliminar una clase que tiene reservas; cancélala', 409));
  await gymClass.destroy();
  res.status(204).send();
};

module.exports = { getAll, getById, create, update, remove };
