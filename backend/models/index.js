const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

// Initialize models with shared sequelize instance
const User = require('./User')(sequelize, DataTypes);
const Movie = require('./Movie')(sequelize, DataTypes);
const Showtime = require('./Showtime')(sequelize, DataTypes);
const Ticket = require('./Ticket')(sequelize, DataTypes);

// Associations
Movie.hasMany(Showtime, { foreignKey: 'movieId', onDelete: 'CASCADE' });
Showtime.belongsTo(Movie, { foreignKey: 'movieId' });

User.hasMany(Ticket, { foreignKey: 'userId', onDelete: 'CASCADE' });
Ticket.belongsTo(User, { foreignKey: 'userId' });

Movie.hasMany(Ticket, { foreignKey: 'movieId', onDelete: 'CASCADE' });
Ticket.belongsTo(Movie, { foreignKey: 'movieId' });

Showtime.hasMany(Ticket, { foreignKey: 'showtimeId', onDelete: 'CASCADE' });
Ticket.belongsTo(Showtime, { foreignKey: 'showtimeId' });

module.exports = { sequelize, User, Movie, Showtime, Ticket };