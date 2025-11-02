import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';

class AdminCreateShowtimeScreen extends StatefulWidget {
  const AdminCreateShowtimeScreen({super.key});

  @override
  State<AdminCreateShowtimeScreen> createState() => _AdminCreateShowtimeScreenState();
}

class _AdminCreateShowtimeScreenState extends State<AdminCreateShowtimeScreen> {
  final _formKey = GlobalKey<FormState>();
  List<dynamic> _movies = [];
  dynamic _selectedMovie;
  final _theaterNameCtrl = TextEditingController();
  final _theaterAddressCtrl = TextEditingController();
  final _theaterRoomCtrl = TextEditingController();
  DateTime? _startTime;
  DateTime? _endTime;
  final _priceCtrl = TextEditingController();
  final _rowsCtrl = TextEditingController(text: '8');
  final _colsCtrl = TextEditingController(text: '10');
  bool _loadingMovies = true;
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _fetchMovies();
  }

  @override
  void dispose() {
    _theaterNameCtrl.dispose();
    _theaterAddressCtrl.dispose();
    _theaterRoomCtrl.dispose();
    _priceCtrl.dispose();
    _rowsCtrl.dispose();
    _colsCtrl.dispose();
    super.dispose();
  }

  Future<void> _fetchMovies() async {
    setState(() => _loadingMovies = true);
    try {
      final res = await DioClient.instance.get('/movies');
      final data = res.data is Map<String, dynamic>
          ? (res.data as Map<String, dynamic>)
          : Map<String, dynamic>.from(res.data);
      final list = data['data'] ?? data['movies'] ?? data['items'] ?? data;
      setState(() {
        _movies = List<dynamic>.from(list);
        _loadingMovies = false;
      });
    } catch (e) {
      setState(() => _loadingMovies = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi tải phim: $e')),
      );
    }
  }

  Future<void> _pickDateTime(bool isStart) async {
    final now = DateTime.now();
    final date = await showDatePicker(
      context: context,
      initialDate: now,
      firstDate: DateTime(now.year - 1),
      lastDate: DateTime(now.year + 2),
    );
    if (date == null) return;
    final time = await showTimePicker(
      context: context,
      initialTime: TimeOfDay.fromDateTime(now),
    );
    if (time == null) return;
    final dt = DateTime(date.year, date.month, date.day, time.hour, time.minute);
    setState(() {
      if (isStart) {
        _startTime = dt;
      } else {
        _endTime = dt;
      }
    });
  }

  String _fmt(DateTime? d) => d == null ? '' : DateFormat('yyyy-MM-dd HH:mm').format(d);

  List<List<String>> _buildSeats(int rows, int cols) {
    return List.generate(rows, (_) => List.generate(cols, (_) => 'available'));
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedMovie == null || _startTime == null || _endTime == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Chọn phim và thời gian bắt đầu/kết thúc')),
      );
      return;
    }
    setState(() => _submitting = true);
    try {
      final rows = int.tryParse(_rowsCtrl.text.trim()) ?? 8;
      final cols = int.tryParse(_colsCtrl.text.trim()) ?? 10;
      final payload = {
        'movieId': _selectedMovie['id'] ?? _selectedMovie['movieId'],
        'theaterName': _theaterNameCtrl.text.trim(),
        'theaterAddress': _theaterAddressCtrl.text.trim(),
        'theaterRoom': _theaterRoomCtrl.text.trim(),
        'startTime': _startTime!.toIso8601String(),
        'endTime': _endTime!.toIso8601String(),
        'price': double.parse(_priceCtrl.text.trim()),
        'availableSeats': _buildSeats(rows, cols),
      };
      await DioClient.instance.post('/showtimes', data: payload);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Tạo suất chiếu thành công')),
        );
        Navigator.of(context).pop(true);
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi tạo suất chiếu: $e')),
      );
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Thêm suất chiếu')),
      body: _loadingMovies
          ? const Center(child: CircularProgressIndicator())
          : Form(
              key: _formKey,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  DropdownButtonFormField<dynamic>(
                    value: _selectedMovie,
                    items: _movies
                        .map((m) => DropdownMenuItem(
                              value: m,
                              child: Text(m['title'] ?? m['name'] ?? 'Phim'),
                            ))
                        .toList(),
                    onChanged: (v) => setState(() => _selectedMovie = v),
                    decoration: const InputDecoration(labelText: 'Phim'),
                    validator: (v) => v == null ? 'Chọn phim' : null,
                  ),
                  TextFormField(
                    controller: _theaterNameCtrl,
                    decoration: const InputDecoration(labelText: 'Tên rạp'),
                    validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập tên rạp' : null,
                  ),
                  TextFormField(
                    controller: _theaterAddressCtrl,
                    decoration: const InputDecoration(labelText: 'Địa chỉ rạp'),
                    validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập địa chỉ' : null,
                  ),
                  TextFormField(
                    controller: _theaterRoomCtrl,
                    decoration: const InputDecoration(labelText: 'Phòng chiếu'),
                    validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập phòng' : null,
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          readOnly: true,
                          decoration: InputDecoration(
                            labelText: 'Bắt đầu',
                            hintText: _fmt(_startTime),
                          ),
                          onTap: () => _pickDateTime(true),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextFormField(
                          readOnly: true,
                          decoration: InputDecoration(
                            labelText: 'Kết thúc',
                            hintText: _fmt(_endTime),
                          ),
                          onTap: () => _pickDateTime(false),
                        ),
                      ),
                    ],
                  ),
                  TextFormField(
                    controller: _priceCtrl,
                    decoration: const InputDecoration(labelText: 'Giá vé'),
                    keyboardType: TextInputType.number,
                    validator: (v) {
                      if (v == null || v.trim().isEmpty) return 'Nhập giá';
                      final n = double.tryParse(v);
                      if (n == null || n <= 0) return 'Giá không hợp lệ';
                      return null;
                    },
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: TextFormField(
                          controller: _rowsCtrl,
                          decoration: const InputDecoration(labelText: 'Số hàng ghế'),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: TextFormField(
                          controller: _colsCtrl,
                          decoration: const InputDecoration(labelText: 'Số cột ghế'),
                          keyboardType: TextInputType.number,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 24),
                  FilledButton.icon(
                    onPressed: _submitting ? null : _submit,
                    icon: _submitting
                        ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2))
                        : const Icon(Icons.check),
                    label: const Text('Tạo'),
                  ),
                ],
              ),
            ),
    );
  }
}