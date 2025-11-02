module.exports = (sequelize, DataTypes) => {
  const Movie = sequelize.define('Movie', {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    poster: { type: DataTypes.STRING, allowNull: false },
    duration: { type: DataTypes.INTEGER, allowNull: false },
    releaseDate: { type: DataTypes.DATE, allowNull: false },
    endDate: { type: DataTypes.DATE, allowNull: false },
    genre: { type: DataTypes.JSON, allowNull: false },
    director: { type: DataTypes.STRING, allowNull: false },
    cast: { type: DataTypes.JSON, allowNull: false },
    language: { type: DataTypes.STRING, allowNull: false },
    ageRating: { type: DataTypes.STRING, allowNull: false },
    trailer: { type: DataTypes.STRING },
    rating: { type: DataTypes.FLOAT, allowNull: false, defaultValue: 0 }
  }, {
    tableName: 'movies'
  });

  return Movie;
};