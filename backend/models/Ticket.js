module.exports = (sequelize, DataTypes) => {
  const Ticket = sequelize.define('Ticket', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    showtimeId: { type: DataTypes.INTEGER, allowNull: false },
    movieId: { type: DataTypes.INTEGER, allowNull: false },
    seats: { type: DataTypes.JSON, allowNull: false },
    totalPrice: { type: DataTypes.FLOAT, allowNull: false },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'completed', 'failed', 'refunded'),
      allowNull: false,
      defaultValue: 'pending'
    },
    paymentMethod: {
      type: DataTypes.ENUM('credit_card', 'momo', 'zalopay', 'banking'),
      allowNull: false
    },
    bookingCode: { type: DataTypes.STRING, unique: true },
    qrCode: { type: DataTypes.STRING }
  }, {
    tableName: 'tickets'
  });

  Ticket.beforeCreate((ticket) => {
    if (!ticket.bookingCode) {
      const randomCode = Math.random().toString(36).substring(2, 10).toUpperCase();
      ticket.bookingCode = `MBT-${randomCode}`;
    }
  });

  return Ticket;
};