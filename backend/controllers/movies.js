const { Movie, Showtime } = require('../models');

// @desc    Lấy tất cả phim
// @route   GET /api/movies
// @access  Public
// Helper: transform backend Movie -> frontend MovieModel schema
const transformMovie = (moviePlain) => {
  try {
    const now = new Date();
    const release = moviePlain.releaseDate ? new Date(moviePlain.releaseDate) : null;
    const end = moviePlain.endDate ? new Date(moviePlain.endDate) : null;

    let status = null;
    if (release && end) {
      status = (release <= now && end >= now) ? 'playing' : (release > now ? 'upcoming' : null);
    }

    const genres = Array.isArray(moviePlain.genre) ? moviePlain.genre : [];
    const media = [];
    if (moviePlain.trailer) {
      media.push({
        id: `${moviePlain.id}-trailer`,
        movieId: String(moviePlain.id),
        description: 'Trailer',
        mediaType: 'Video',
        mediaURL: moviePlain.trailer
      });
    }
    if (moviePlain.poster) {
      media.push({
        id: `${moviePlain.id}-poster`,
        movieId: String(moviePlain.id),
        description: 'Poster',
        mediaType: 'Image',
        mediaURL: moviePlain.poster
      });
    }

    const actors = Array.isArray(moviePlain.cast)
      ? moviePlain.cast.map((name, idx) => ({
          id: `${moviePlain.id}-actor-${idx}`,
          name,
          imageURL: null,
          role: null
        }))
      : [];

    return {
      movieId: String(moviePlain.id),
      title: moviePlain.title,
      description: moviePlain.description,
      nation: moviePlain.language,
      status,
      duration: moviePlain.duration,
      rating: moviePlain.rating,
      releaseDate: moviePlain.releaseDate,
      ageRating: moviePlain.ageRating,
      genres,
      media,
      actors
    };
  } catch (e) {
    // fallback to minimal mapping
    return {
      movieId: String(moviePlain.id),
      title: moviePlain.title,
      description: moviePlain.description,
      duration: moviePlain.duration,
      rating: moviePlain.rating,
      releaseDate: moviePlain.releaseDate
    };
  }
};

exports.getMovies = async (req, res) => {
  try {
    const movies = await Movie.findAll();
    const transformed = movies.map(m => transformMovie(m.toJSON()));

    res.status(200).json({
      success: true,
      count: transformed.length,
      data: transformed
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy một phim theo ID
// @route   GET /api/movies/:id
// @access  Public
exports.getMovie = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim'
      });
    }

    res.status(200).json({
      success: true,
      data: transformMovie(movie.toJSON())
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Tạo phim mới
// @route   POST /api/movies
// @access  Private/Admin
exports.createMovie = async (req, res) => {
  try {
    const movie = await Movie.create(req.body);

    res.status(201).json({
      success: true,
      data: movie
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Cập nhật phim
// @route   PUT /api/movies/:id
// @access  Private/Admin
exports.updateMovie = async (req, res) => {
  try {
    let movie = await Movie.findByPk(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim'
      });
    }

    await Movie.update(req.body, { where: { id: req.params.id } });
    movie = await Movie.findByPk(req.params.id);

    res.status(200).json({
      success: true,
      data: movie
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Xóa phim
// @route   DELETE /api/movies/:id
// @access  Private/Admin
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByPk(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy phim'
      });
    }

    // Kiểm tra xem phim có lịch chiếu không
    const showtimes = await Showtime.findAll({ where: { movieId: req.params.id } });
    if (showtimes.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa phim đã có lịch chiếu'
      });
    }

    await movie.destroy();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Tìm kiếm phim
// @route   GET /api/movies/search
// @access  Public
exports.searchMovies = async (req, res) => {
  try {
    const { keyword } = req.query;
    
    if (!keyword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp từ khóa tìm kiếm'
      });
    }

    const { Op } = require('sequelize');
    const movies = await Movie.findAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${keyword}%` } },
          { director: { [Op.like]: `%${keyword}%` } }
        ]
      }
    });

    const transformed = movies.map(m => transformMovie(m.toJSON()));
    res.status(200).json({
      success: true,
      count: transformed.length,
      data: transformed
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy phim đang chiếu
// @route   GET /api/movies/now-showing
// @access  Public
exports.getNowShowingMovies = async (req, res) => {
  try {
    const currentDate = new Date();
    
    const { Op } = require('sequelize');
    const movies = await Movie.findAll({
      where: {
        releaseDate: { [Op.lte]: currentDate },
        endDate: { [Op.gte]: currentDate }
      }
    });

    const transformed = movies.map(m => transformMovie(m.toJSON()));
    res.status(200).json({
      success: true,
      count: transformed.length,
      data: transformed
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};

// @desc    Lấy phim sắp chiếu
// @route   GET /api/movies/coming-soon
// @access  Public
exports.getComingSoonMovies = async (req, res) => {
  try {
    const currentDate = new Date();
    
    const { Op } = require('sequelize');
    const movies = await Movie.findAll({
      where: {
        releaseDate: { [Op.gt]: currentDate }
      }
    });

    res.status(200).json({
      success: true,
      count: movies.length,
      data: movies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Lỗi server',
      error: error.message
    });
  }
};