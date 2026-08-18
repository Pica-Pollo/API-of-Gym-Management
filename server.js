require('dotenv').config();

const app = require('./app');
const sequelize = require('./src/config/database');
require('./src/models');
const seedAdmin = require('./seed');

const PORT = Number(process.env.PORT || 3000);

const startServer = async () => {
  await sequelize.authenticate();
  await sequelize.sync();
  await seedAdmin();
  return app.listen(PORT, () => {
    console.log(`API ejecutándose en http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error('No fue posible iniciar la API:', error.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
