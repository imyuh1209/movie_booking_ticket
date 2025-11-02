import 'package:flutter/material.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';
import 'package:go_router/go_router.dart';
import 'dart:math' as math;

class AdminMoviesScreen extends StatefulWidget {
  const AdminMoviesScreen({super.key});

  @override
  State<AdminMoviesScreen> createState() => _AdminMoviesScreenState();
}

class _AdminMoviesScreenState extends State<AdminMoviesScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _allMovies = [];
  List<dynamic> _movies = [];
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
      // Dùng public endpoint để lấy toàn bộ danh sách phim, sau đó phân trang phía client
      final res = await DioClient.instance.get('/movies');
      final data = res.data is Map<String, dynamic>
          ? (res.data as Map<String, dynamic>)
          : Map<String, dynamic>.from(res.data);
      final list = data['data'] ?? data['movies'] ?? data['items'] ?? [];
      _allMovies = List<dynamic>.from(list);
      _total = _allMovies.length;
      final start = (_page - 1) * _limit;
      final end = math.min(start + _limit, _total ?? 0);
      _movies = start < end ? _allMovies.sublist(start, end) : [];
      setState(() {
        // _movies và _total đã được tính ở trên
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _deleteMovie(String id) async {
    try {
      await DioClient.instance.delete('/admin/movies/$id');
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Xoá phim thành công')),
      );
      _fetch();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi xoá phim: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return Center(child: Text('Lỗi: $_error'));
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(8.0),
          child: Row(
            children: [
              ElevatedButton.icon(
                icon: const Icon(Icons.add),
                label: const Text('Thêm phim'),
                onPressed: () async {
                  final ok = await context.push('/admin/movies/create');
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
            itemCount: _movies.length,
            separatorBuilder: (_, __) => const Divider(height: 1),
            itemBuilder: (context, index) {
              final m = _movies[index];
              final id = (m['id'] ?? m['movieId'] ?? '').toString();
              final name = (m['title'] ?? m['name'] ?? '');
              final genre = (m['genre'] ?? '');
              return ListTile(
                leading: const Icon(Icons.movie),
                title: Text(name),
                subtitle: Text('$genre'),
                trailing: IconButton(
                  icon: const Icon(Icons.delete, color: Colors.red),
                  onPressed: () async {
                    final ok = await showDialog<bool>(
                          context: context,
                          builder: (ctx) => AlertDialog(
                            title: const Text('Xác nhận xoá'),
                            content: Text('Xoá phim "$name"?'),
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
                    if (ok) _deleteMovie(id);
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