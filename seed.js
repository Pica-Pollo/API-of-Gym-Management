const bcrypt = require('bcrypt');
const { User } = require('./src/models');

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL || 'admin@gym.local';
  const password = process.env.ADMIN_PASSWORD || 'Admin12345!';
  const existing = await User.findOne({ where: { email } });
  if (!existing) {
    await User.create({
      name: 'Gym Administrator',
      email,
      password: await bcrypt.hash(password, 12),
      role: 'admin',
    });
    console.log(`Usuario admin creado: ${email}`);
  }
};

module.exports = seedAdmin;
