import 'package:flutter/material.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';
import 'package:go_router/go_router.dart';
import 'package:movie_booking_ticket/features/auth/controllers/save_token_user_service.dart';

class AdminUsersScreen extends StatefulWidget {
  const AdminUsersScreen({super.key});

  @override
  State<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends State<AdminUsersScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _users = [];
  int _page = 1;
  int _limit = 10;
  int? _total;

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  Future<void> _fetch({int? page}) async {
    setState(() {
      _loading = true;
      _error = null;
      if (page != null) _page = page;
    });
    try {
      final res = await DioClient.instance.get(
        '/admin/users',
        queryParameters: {'page': _page, 'limit': _limit},
      );
      final data = res.data is Map<String, dynamic>
          ? (res.data as Map<String, dynamic>)
          : Map<String, dynamic>.from(res.data);
      final list = data['users'] ?? data['data'] ?? data['items'] ?? [];
      setState(() {
        _users = List<dynamic>.from(list);
        _total = data['total'] as int?;
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _deleteUser(String id) async {
    try {
      await DioClient.instance.delete(
        '/admin/users/$id',
      );
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Xoá người dùng thành công')),
      );
      _fetch();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi xoá người dùng: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(child: Text('Lỗi: $_error'));
    }
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(8.0),
          child: Row(
            children: [
              ElevatedButton.icon(
                icon: const Icon(Icons.add),
                label: const Text('Thêm người dùng'),
                onPressed: () async {
                  final ok = await context.push('/admin/users/create');
                  if (ok == true) {
                    _fetch();
                  }
                },
              ),
              const Spacer(),
              IconButton(
                icon: const Icon(Icons.refresh),
                onPressed: _fetch,
              ),
            ],
          ),
        ),
        Expanded(
          child: ListView.separated(
            itemCount: _users.length,
            separatorBuilder: (_, __) => const Divider(height: 1),
            itemBuilder: (context, index) {
              final u = _users[index];
              final id = (u['id'] ?? u['userId'] ?? '').toString();
              final name = (u['name'] ?? u['userName'] ?? '');
              final email = (u['email'] ?? '');
              final role = (u['role'] ?? '');
              return ListTile(
                leading: CircleAvatar(child: Text(name.isNotEmpty ? name[0] : '?')),
                title: Text(name),
                subtitle: Text('$email • $role'),
                trailing: role.toString().toLowerCase() == 'admin'
                    ? const SizedBox.shrink()
                    : IconButton(
                        icon: const Icon(Icons.delete, color: Colors.red),
                        onPressed: () async {
                          final ok = await showDialog<bool>(
                                context: context,
                                builder: (ctx) => AlertDialog(
                                  title: const Text('Xác nhận xoá'),
                                  content: Text('Xoá người dùng "$name"?'),
                                  actions: [
                                    TextButton(
                                      onPressed: () => Navigator.pop(ctx, false),
                                      child: const Text('Huỷ'),
                                    ),
                                    ElevatedButton(
                                      onPressed: () => Navigator.pop(ctx, true),
                                      child: const Text('Xoá'),
                                    ),
                                  ],
                                ),
                              ) ??
                              false;
                          if (ok) _deleteUser(id);
                        },
                      ),
              );
            },
          ),
        ),
        _buildPagination(),
      ],
    );
  }

  Widget _buildPagination() {
    final totalPages = _total != null && _limit > 0
        ? ((_total! + _limit - 1) ~/ _limit)
        : null;
    return Padding(
      padding: const EdgeInsets.all(8.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          IconButton(
            icon: const Icon(Icons.chevron_left),
            onPressed: _page > 1 ? () => _fetch(page: _page - 1) : null,
          ),
          Text('Trang $_page${totalPages != null ? '/$totalPages' : ''}'),
          IconButton(
            icon: const Icon(Icons.chevron_right),
            onPressed: totalPages == null || _page < totalPages
                ? () => _fetch(page: _page + 1)
                : null,
          ),
        ],
      ),
    );
  }
}