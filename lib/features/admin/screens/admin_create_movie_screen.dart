import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:movie_booking_ticket/core/dio/dio_client.dart';

class AdminCreateMovieScreen extends StatefulWidget {
  const AdminCreateMovieScreen({super.key});

  @override
  State<AdminCreateMovieScreen> createState() => _AdminCreateMovieScreenState();
}

class _AdminCreateMovieScreenState extends State<AdminCreateMovieScreen> {
  final _formKey = GlobalKey<FormState>();
  final _titleCtrl = TextEditingController();
  final _descCtrl = TextEditingController();
  final _posterCtrl = TextEditingController();
  final _durationCtrl = TextEditingController();
  DateTime? _releaseDate;
  DateTime? _endDate;
  final _genreCtrl = TextEditingController();
  final _directorCtrl = TextEditingController();
  final _castCtrl = TextEditingController();
  final _languageCtrl = TextEditingController();
  final _ageRatingCtrl = TextEditingController();
  final _trailerCtrl = TextEditingController();
  bool _submitting = false;

  @override
  void dispose() {
    _titleCtrl.dispose();
    _descCtrl.dispose();
    _posterCtrl.dispose();
    _durationCtrl.dispose();
    _genreCtrl.dispose();
    _directorCtrl.dispose();
    _castCtrl.dispose();
    _languageCtrl.dispose();
    _ageRatingCtrl.dispose();
    _trailerCtrl.dispose();
    super.dispose();
  }

  Future<void> _pickDate(bool isRelease) async {
    final now = DateTime.now();
    final res = await showDatePicker(
      context: context,
      initialDate: now,
      firstDate: DateTime(now.year - 1),
      lastDate: DateTime(now.year + 3),
    );
    if (res != null) {
      setState(() {
        if (isRelease) {
          _releaseDate = res;
        } else {
          _endDate = res;
        }
      });
    }
  }

  String _fmtDate(DateTime? d) => d == null ? '' : DateFormat('yyyy-MM-dd').format(d);

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_releaseDate == null || _endDate == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Chọn ngày phát hành và ngày kết thúc')),
      );
      return;
    }
    setState(() => _submitting = true);
    try {
      final payload = {
        'title': _titleCtrl.text.trim(),
        'description': _descCtrl.text.trim(),
        'poster': _posterCtrl.text.trim(),
        'duration': int.parse(_durationCtrl.text.trim()),
        'releaseDate': _releaseDate!.toIso8601String(),
        'endDate': _endDate!.toIso8601String(),
        'genre': _genreCtrl.text.split(',').map((e) => e.trim()).where((e) => e.isNotEmpty).toList(),
        'director': _directorCtrl.text.trim(),
        'cast': _castCtrl.text.split(',').map((e) => e.trim()).where((e) => e.isNotEmpty).toList(),
        'language': _languageCtrl.text.trim(),
        'ageRating': _ageRatingCtrl.text.trim(),
        'trailer': _trailerCtrl.text.trim().isEmpty ? null : _trailerCtrl.text.trim(),
      };
      await DioClient.instance.post('/movies', data: payload);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Tạo phim thành công')),
        );
        Navigator.of(context).pop(true);
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Lỗi tạo phim: $e')),
      );
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Thêm phim')),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            TextFormField(
              controller: _titleCtrl,
              decoration: const InputDecoration(labelText: 'Tiêu đề'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập tiêu đề' : null,
            ),
            TextFormField(
              controller: _descCtrl,
              decoration: const InputDecoration(labelText: 'Mô tả'),
              maxLines: 3,
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập mô tả' : null,
            ),
            TextFormField(
              controller: _posterCtrl,
              decoration: const InputDecoration(labelText: 'Poster URL'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập poster URL' : null,
            ),
            TextFormField(
              controller: _durationCtrl,
              decoration: const InputDecoration(labelText: 'Thời lượng (phút)'),
              keyboardType: TextInputType.number,
              validator: (v) {
                if (v == null || v.trim().isEmpty) return 'Nhập thời lượng';
                final n = int.tryParse(v);
                if (n == null || n <= 0) return 'Số không hợp lệ';
                return null;
              },
            ),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    readOnly: true,
                    decoration: InputDecoration(
                      labelText: 'Ngày phát hành',
                      hintText: _fmtDate(_releaseDate),
                    ),
                    onTap: () => _pickDate(true),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextFormField(
                    readOnly: true,
                    decoration: InputDecoration(
                      labelText: 'Ngày kết thúc',
                      hintText: _fmtDate(_endDate),
                    ),
                    onTap: () => _pickDate(false),
                  ),
                ),
              ],
            ),
            TextFormField(
              controller: _genreCtrl,
              decoration: const InputDecoration(labelText: 'Thể loại (phân cách bằng dấu phẩy)'),
            ),
            TextFormField(
              controller: _directorCtrl,
              decoration: const InputDecoration(labelText: 'Đạo diễn'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập đạo diễn' : null,
            ),
            TextFormField(
              controller: _castCtrl,
              decoration: const InputDecoration(labelText: 'Diễn viên (phân cách bằng dấu phẩy)'),
            ),
            TextFormField(
              controller: _languageCtrl,
              decoration: const InputDecoration(labelText: 'Ngôn ngữ'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập ngôn ngữ' : null,
            ),
            TextFormField(
              controller: _ageRatingCtrl,
              decoration: const InputDecoration(labelText: 'Giới hạn độ tuổi (vd: C13)'),
              validator: (v) => (v == null || v.trim().isEmpty) ? 'Nhập giới hạn độ tuổi' : null,
            ),
            TextFormField(
              controller: _trailerCtrl,
              decoration: const InputDecoration(labelText: 'Trailer URL (tuỳ chọn)'),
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