

import 'package:dio/dio.dart';
import 'package:movie_booking_ticket/core/models/auth/user_model.dart';
import 'package:movie_booking_ticket/features/auth/controllers/auth_service.dart';
import 'package:movie_booking_ticket/core/constants/constants.dart';

class AuthController {
  final AuthService _authService;
  final Dio dio;

  AuthController({required this.dio}) : _authService = AuthService(dio);

  Future<UserModel> login(String userName, String password) async {
    // Map username input to email for Node backend
    final payload = {
      'email': userName,
      'password': password,
    };

    final response = await dio.post(ApiConstants.loginEndpoint, data: payload);
    final data = response.data;

    final token = data['token'] ?? data['data']?['token'];
    final user = data['user'] ?? data['data']?['user'] ?? data['data'];

    // Fallback expireTime: +7 days since backend doesn't return it
    final expire = DateTime.now().add(const Duration(days: 7)).toUtc().toIso8601String();

    return UserModel(
      userId: user?['id']?.toString(),
      userName: user?['name'],
      email: user?['email'] ?? userName,
      fullName: user?['name'],
      avatarUrl: user?['avatar'],
      phoneNumber: user?['phone']?.toString(),
      jwtToken: token,
      expireTime: expire,
      role: user?['role']?.toString(),
    );
  }

  Future<UserModel> register(String userName, String email, String password, String confirmPassword) async {
    final payload = {
      'name': userName,
      'email': email,
      'password': password,
      'phone': '',
    };

    final response = await dio.post(ApiConstants.registerEndpoint, data: payload);
    final data = response.data;

    final token = data['token'] ?? data['data']?['token'];
    final user = data['user'] ?? data['data']?['user'] ?? data['data'];
    final expire = DateTime.now().add(const Duration(days: 7)).toUtc().toIso8601String();

    return UserModel(
      userId: user?['id']?.toString(),
      userName: user?['name'] ?? userName,
      email: user?['email'] ?? email,
      fullName: user?['name'] ?? userName,
      avatarUrl: user?['avatar'],
      phoneNumber: user?['phone']?.toString(),
      jwtToken: token,
      expireTime: expire,
      role: user?['role']?.toString(),
    );
  }

  Future<bool> verifyEmail(String email, String token) async {
    try {
      // Gọi API xác thực email
      final response = await _authService.verifyEmail(email, token);
      return response; // Giả sử API trả về true nếu xác thực thành công
    } catch (e) {
      throw Exception('Không thể xác thực email: ${e.toString()}');
    }
  }

}