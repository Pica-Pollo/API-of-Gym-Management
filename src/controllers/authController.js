const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

const createToken = (user) => {
  if (!process.env.JWT_SECRET) throw new AppError('JWT_SECRET no está configurado', 500);
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  });
};

const register = async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) throw new AppError('El correo ya está registrado', 409);

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hashedPassword });
  res.status(201).json({ success: true, data: { user: publicUser(user), token: createToken(user) } });
};

const login = async (req, res, next) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new AppError('Correo o contraseña incorrectos', 401));
  }
  res.status(200).json({ success: true, data: { user: publicUser(user), token: createToken(user) } });
};

module.exports = { register, login, publicUser };
