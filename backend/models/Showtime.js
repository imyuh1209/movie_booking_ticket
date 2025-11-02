module.exports = (sequelize, DataTypes) => {
  const Showtime = sequelize.define('Showtime', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    movieId: { type: DataTypes.INTEGER, allowNull: false },
    theaterName: { type: DataTypes.STRING, allowNull: false },
    theaterAddress: { type: DataTypes.STRING, allowNull: false },
    theaterRoom: { type: DataTypes.STRING, allowNull: false },
    startTime: { type: DataTypes.DATE, allowNull: false },
    endTime: { type: DataTypes.DATE, allowNull: false },
    price: { type: DataTypes.FLOAT, allowNull: false },
    availableSeats: { type: DataTypes.JSON, allowNull: false }
  }, {
    tableName: 'showtimes'
  });

  return Showtime;
};