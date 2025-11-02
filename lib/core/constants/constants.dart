class ApiConstants {
  // Base URL API
  // Web: dùng localhost
  // Mobile emulator: có thể chuyển thành 10.0.2.2 khi cần
  static const String baseUrl = 'http://localhost:5000/api';

  // Movies
  static const String moviesEndpoint = '/movies';
  static const String searchMoviesEndpoint = '/movies/search';

  // Tickets
  static const String ticketsEndpoint = '/tickets';
  static const String myTicketEndpoint = '/orders/movies/{userId}';
  static const String movieTicketEndpoint = '/orders/movies/{userId}';
  static const String bookingsEndpoint = '/bookings';

  // Auth (Node backend)
  static const String registerEndpoint = '/auth/register';
  static const String loginEndpoint = '/auth/login';
  static const String getProfileEndpoint = '/auth/me';
  static const String updateProfileEndpoint = '/auth/updatedetails';
  static const String changePasswordEndpoint = '/auth/updatepassword';
  static const String updateAvatarEndpoint = '/account/update-avatar';
  // --------------------------------------------------------
}
