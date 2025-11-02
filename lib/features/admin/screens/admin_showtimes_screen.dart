import 'package:flutter/material.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';
import 'package:go_router/go_router.dart';

class AdminShowtimesScreen extends StatefulWidget {
  const AdminShowtimesScreen({super.key});

  @override
  State<AdminShowtimesScreen> createState() => _AdminShowtimesScreenState();
}

class _AdminShowtimesScreenState extends State<AdminShowtimesScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _showtimes = [];

  @override
  void initState() {
    super.initState();
    _fetch();
  }

  Future<void> _fetch() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final res = await DioClient.instance.get('/showtimes');
      final data = res.data is Map<String, dynamic>
          ? (res.data as Map<String, dynamic>)
          : Map<String, dynamic>.from(res.data);
      final list = data['data'] ?? data['showtimes'] ?? data['items'] ?? data;
      setState(() {
        _showtimes = List<dynamic>.from(list);
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _deleteShowtime(String id) async {
    try {
      await DioClient.instance.delete('/showtimes/$id');
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Xoá suất chiếu thành công')),
      );
      _fetch();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi xoá suất chiếu: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.all(8.0),
          child: Row(
            children: [
              ElevatedButton.icon(
                icon: const Icon(Icons.add),
                label: const Text('Thêm suất chiếu'),
                onPressed: () async {
                  final ok = await context.push('/admin/showtimes/create');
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
          child: _loading
              ? const Center(child: CircularProgressIndicator())
              : _error != null
                  ? Center(child: Text('Lỗi: $_error'))
                  : ListView.separated(
                      itemCount: _showtimes.length,
                      separatorBuilder: (_, __) => const Divider(height: 1),
                      itemBuilder: (context, index) {
                        final s = _showtimes[index];
                        final id = (s['id'] ?? s['showtimeId'] ?? '').toString();
                        final movie = s['Movie'] ?? s['movie'] ?? {};
                        final theaterName = s['theaterName'] ?? '';
                        final room = s['theaterRoom'] ?? '';
                        final start = s['startTime'] ?? '';
                        final end = s['endTime'] ?? '';
                        return ListTile(
                          leading: const Icon(Icons.schedule),
                          title: Text('${movie['title'] ?? 'Phim'} • $theaterName ($room)'),
                          subtitle: Text('Bắt đầu: $start\nKết thúc: $end'),
                          trailing: IconButton(
                            icon: const Icon(Icons.delete, color: Colors.red),
                            onPressed: () async {
                              final ok = await showDialog<bool>(
                                    context: context,
                                    builder: (ctx) => AlertDialog(
                                      title: const Text('Xác nhận xoá'),
                                      content: const Text('Xoá suất chiếu này?'),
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
                              if (ok) _deleteShowtime(id);
                            },
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }
}