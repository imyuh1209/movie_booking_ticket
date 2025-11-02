import 'package:flutter/material.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';

class AdminTicketsScreen extends StatefulWidget {
  const AdminTicketsScreen({super.key});

  @override
  State<AdminTicketsScreen> createState() => _AdminTicketsScreenState();
}

class _AdminTicketsScreenState extends State<AdminTicketsScreen> {
  bool _loading = true;
  String? _error;
  List<dynamic> _tickets = [];
  int _page = 1;
  int _limit = 10;
  int? _total;

  final List<String> _statuses = const ['booked', 'cancelled', 'refunded'];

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
        '/admin/tickets',
        queryParameters: {'page': _page, 'limit': _limit},
      );
      final data = res.data is Map<String, dynamic>
          ? (res.data as Map<String, dynamic>)
          : Map<String, dynamic>.from(res.data);
      final list = data['tickets'] ?? data['data'] ?? data['items'] ?? [];
      setState(() {
        _tickets = List<dynamic>.from(list);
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

  Future<void> _updateStatus(String id, String status) async {
    try {
      await DioClient.instance.put('/admin/tickets/$id/status', data: {'status': status});
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Cập nhật trạng thái vé thành công')),
      );
      _fetch();
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi cập nhật trạng thái: $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) return Center(child: Text('Lỗi: $_error'));
    return Column(
      children: [
        Expanded(
          child: ListView.separated(
            itemCount: _tickets.length,
            separatorBuilder: (_, __) => const Divider(height: 1),
            itemBuilder: (context, index) {
              final t = _tickets[index];
              final id = (t['id'] ?? t['ticketId'] ?? '').toString();
              final user = t['user'] ?? {};
              final movie = t['movie'] ?? {};
              final showtime = t['showtime'] ?? {};
              final status = (t['status'] ?? '').toString();

              return ListTile(
                leading: const Icon(Icons.confirmation_number),
                title: Text('${movie['title'] ?? movie['name'] ?? 'Phim'}'),
                subtitle: Text('User: ${user['name'] ?? user['userName'] ?? 'N/A'}\nSuất: ${showtime['startTime'] ?? ''}'),
                trailing: DropdownButton<String>(
                  value: _statuses.contains(status) ? status : null,
                  hint: const Text('Status'),
                  items: _statuses
                      .map((s) => DropdownMenuItem(value: s, child: Text(s)))
                      .toList(),
                  onChanged: (val) {
                    if (val != null) _updateStatus(id, val);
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