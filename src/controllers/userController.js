const bcrypt = require('bcrypt');
const { User, Membership } = require('../models');
const AppError = require('../utils/AppError');
const { publicUser } = require('./authController');

const getAll = async (req, res) => {
  const users = await User.findAll({
    attributes: { exclude: ['password'] },
    include: [{ model: Membership, as: 'membership' }],
    order: [['id', 'ASC']],
  });
  res.status(200).json({ success: true, results: users.length, data: { users } });
};

const getById = async (req, res, next) => {
  const id = Number(req.params.id);
  if (req.user.role !== 'admin' && req.user.id !== id) return next(new AppError('Solo puedes consultar tu propio usuario', 403));
  const user = await User.findByPk(id, {
    attributes: { exclude: ['password'] },
    include: [{ model: Membership, as: 'membership' }],
  });
  if (!user) return next(new AppError('Usuario no encontrado', 404));
  res.status(200).json({ success: true, data: { user } });
};

const update = async (req, res, next) => {
  const id = Number(req.params.id);
  if (req.user.role !== 'admin' && req.user.id !== id) return next(new AppError('Solo puedes modificar tu propio usuario', 403));
  if (req.user.role !== 'admin' && Object.prototype.hasOwnProperty.call(req.body, 'role')) {
    return next(new AppError('Solo un admin puede cambiar roles', 403));
  }

  const user = await User.findByPk(id);
  if (!user) return next(new AppError('Usuario no encontrado', 404));
  const changes = { ...req.body };
  if (changes.password) changes.password = await bcrypt.hash(changes.password, 12);
  await user.update(changes);
  res.status(200).json({ success: true, data: { user: publicUser(user) } });
};

const remove = async (req, res, next) => {
  const user = await User.findByPk(req.params.id);
  if (!user) return next(new AppError('Usuario no encontrado', 404));
  await user.destroy();
  res.status(204).send();
};

module.exports = { getAll, getById, update, remove };
