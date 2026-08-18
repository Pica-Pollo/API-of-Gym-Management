const User = require('./User');
const Membership = require('./Membership');
const GymClass = require('./GymClass');
const Booking = require('./Booking');

User.hasOne(Membership, { foreignKey: 'userId', as: 'membership', onDelete: 'CASCADE' });
Membership.belongsTo(User, { foreignKey: 'userId', as: 'user' });

User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings', onDelete: 'CASCADE' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

GymClass.hasMany(Booking, { foreignKey: 'classId', as: 'bookings', onDelete: 'RESTRICT' });
Booking.belongsTo(GymClass, { foreignKey: 'classId', as: 'gymClass' });

module.exports = { User, Membership, GymClass, Booking };
