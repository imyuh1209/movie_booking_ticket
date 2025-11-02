import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';
import 'package:movie_booking_ticket/features/auth/controllers/save_token_user_service.dart';
import 'package:movie_booking_ticket/features/admin/screens/admin_users_screen.dart';
import 'package:movie_booking_ticket/features/admin/screens/admin_movies_screen.dart';
import 'package:movie_booking_ticket/features/admin/screens/admin_tickets_screen.dart';
import 'package:movie_booking_ticket/features/admin/screens/admin_showtimes_screen.dart';

class AdminDashboardScreen extends StatefulWidget {
  const AdminDashboardScreen({super.key});

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  bool _loading = true;
  String? _error;
  Map<String, dynamic>? _stats;

  @override
  void initState() {
    super.initState();
    _init();
  }

  Future<void> _init() async {
    try {
      final user = await SaveTokenUserService.getUser();
      final role = user?.role?.toLowerCase();
      if (role != 'admin') {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Bạn không có quyền truy cập Admin')),
          );
          context.go('/home');
        }
        return;
      }

      final response = await DioClient.instance.get('/admin/dashboard');
      setState(() {
        _stats = response.data is Map<String, dynamic>
            ? (response.data as Map<String, dynamic>)
            : Map<String, dynamic>.from(response.data);
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return DefaultTabController(
      length: 5,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Admin Dashboard'),
          bottom: const TabBar(
            isScrollable: true,
            tabs: [
              Tab(text: 'Tổng quan'),
              Tab(text: 'Users'),
              Tab(text: 'Movies'),
              Tab(text: 'Showtimes'),
              Tab(text: 'Tickets'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            _loading
                ? const Center(child: CircularProgressIndicator())
                : _error != null
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Text(
                            'Lỗi: $_error',
                            style: const TextStyle(color: Colors.red),
                          ),
                        ),
                      )
                    : _buildStats(),
            const AdminUsersScreen(),
            const AdminMoviesScreen(),
            const AdminShowtimesScreen(),
            const AdminTicketsScreen(),
          ],
        ),
      ),
    );
  }

  Widget _buildStats() {
    final s = _stats ?? {};
    final items = [
      _StatItem('Tổng người dùng', s['totalUsers']),
      _StatItem('Tổng phim', s['totalMovies']),
      _StatItem('Tổng vé', s['totalTickets']),
      _StatItem('Doanh thu', s['totalRevenue']),
    ];

    return RefreshIndicator(
      onRefresh: _init,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Wrap(
            spacing: 16,
            runSpacing: 16,
            children: items
                .map((i) => _StatCard(title: i.title, value: i.value))
                .toList(),
          ),
          const SizedBox(height: 24),
          const Text(
            'Thống kê theo tháng',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 8),
          _buildMonthlyStats(s['monthlyStats'] as List<dynamic>?),
        ],
      ),
    );
  }

  Widget _buildMonthlyStats(List<dynamic>? monthly) {
    if (monthly == null || monthly.isEmpty) {
      return const Text('Không có dữ liệu');
    }
    return Column(
      children: monthly.map((m) {
        final month = m['month'] ?? '-';
        final ticketCount = m['ticketCount'] ?? 0;
        final revenue = m['revenue'] ?? 0;
        return Card(
          child: ListTile(
            title: Text('Tháng $month'),
            subtitle: Text('Vé: $ticketCount'),
            trailing: Text('Doanh thu: $revenue'),
          ),
        );
      }).toList(),
    );
  }
}

class _StatItem {
  final String title;
  final dynamic value;
  _StatItem(this.title, this.value);
}

class _StatCard extends StatelessWidget {
  final String title;
  final dynamic value;
  const _StatCard({super.key, required this.title, required this.value});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 200,
      height: 120,
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
              const Spacer(),
              Text(
                '$value',
                style: const TextStyle(fontSize: 18),
              ),
            ],
          ),
        ),
      ),
    );
  }
}