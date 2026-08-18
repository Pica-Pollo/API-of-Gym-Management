const { Membership, User } = require('../models');
const AppError = require('../utils/AppError');

const assertDates = (startDate, endDate) => {
  if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
    throw new AppError('endDate debe ser igual o posterior a startDate', 400);
  }
};

const includeUser = { model: User, as: 'user', attributes: { exclude: ['password'] } };

const getAll = async (req, res) => {
  const where = req.user.role === 'admin' ? {} : { userId: req.user.id };
  const memberships = await Membership.findAll({ where, include: [includeUser], order: [['id', 'ASC']] });
  res.status(200).json({ success: true, results: memberships.length, data: { memberships } });
};

const getById = async (req, res, next) => {
  const membership = await Membership.findByPk(req.params.id, { include: [includeUser] });
  if (!membership) return next(new AppError('Membresía no encontrada', 404));
  if (req.user.role !== 'admin' && membership.userId !== req.user.id) return next(new AppError('No puedes consultar esta membresía', 403));
  res.status(200).json({ success: true, data: { membership } });
};

const create = async (req, res, next) => {
  const { startDate, endDate, userId } = req.body;
  assertDates(startDate, endDate);
  const user = await User.findByPk(userId);
  if (!user) return next(new AppError('Usuario no encontrado', 404));
  const existing = await Membership.findOne({ where: { userId } });
  if (existing) return next(new AppError('El usuario ya tiene una membresía', 409));
  const membership = await Membership.create(req.body);
  const result = await Membership.findByPk(membership.id, { include: [includeUser] });
  res.status(201).json({ success: true, data: { membership: result } });
};

const update = async (req, res, next) => {
  const membership = await Membership.findByPk(req.params.id);
  if (!membership) return next(new AppError('Membresía no encontrada', 404));
  const startDate = req.body.startDate || membership.startDate;
  const endDate = req.body.endDate || membership.endDate;
  assertDates(startDate, endDate);
  if (req.body.userId && req.body.userId !== membership.userId) {
    const user = await User.findByPk(req.body.userId);
    if (!user) return next(new AppError('Usuario no encontrado', 404));
    const existing = await Membership.findOne({ where: { userId: req.body.userId } });
    if (existing) return next(new AppError('El usuario destino ya tiene una membresía', 409));
  }
  await membership.update(req.body);
  const result = await Membership.findByPk(membership.id, { include: [includeUser] });
  res.status(200).json({ success: true, data: { membership: result } });
};

const remove = async (req, res, next) => {
  const membership = await Membership.findByPk(req.params.id);
  if (!membership) return next(new AppError('Membresía no encontrada', 404));
  await membership.destroy();
  res.status(204).send();
};

module.exports = { getAll, getById, create, update, remove };
