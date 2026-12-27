import 'package:material_ui/material_ui.dart';

import 'api.dart';

/// What went wrong, with a button to try again.
class Problem extends StatelessWidget {
  const Problem(this.text, {super.key, required this.retry});
  final String text;
  final VoidCallback retry;

  @override
  Widget build(BuildContext context) => Center(
    child: Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: 12,
        children: [
          Text(text, textAlign: TextAlign.center),
          FilledButton(onPressed: retry, child: const Text('Try again')),
        ],
      ),
    ),
  );
}

/// A list that a service sends page by page. Pull down to load it again.
class PagedList extends StatefulWidget {
  const PagedList({super.key, required this.api, required this.service, required this.path, required this.empty, required this.item});
  final Api api;
  final String service, path, empty;
  final Widget Function(Json item, Future<void> Function() reload) item;

  @override
  State<PagedList> createState() => _PagedListState();
}

class _PagedListState extends State<PagedList> {
  List<Json>? _items;
  String? _next, _problem;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load({bool more = false}) async {
    if (_busy) return;
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final after = more ? '&cursor=${Uri.encodeQueryComponent(_next!)}' : '';
      final page = await widget.api.get(widget.service, '${widget.path}?limit=30$after') as Json;
      _items = [if (more) ..._items!, ...(page['items'] as List).cast<Json>()];
      _next = page['nextCursor'] as String?;
    } on ApiProblem catch (e) {
      _problem = e.message;
    }
    _busy = false;
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final items = _items;
    if (_problem case final problem?) return Problem(problem, retry: _load);
    if (items == null) return const Center(child: CircularProgressIndicator());
    return RefreshIndicator(
      onRefresh: _load,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(12),
        children: [
          if (items.isEmpty)
            Padding(
              padding: const EdgeInsets.all(32),
              child: Text(widget.empty, textAlign: TextAlign.center),
            ),
          for (final i in items) widget.item(i, _load),
          if (_next != null) TextButton(onPressed: _busy ? null : () => _load(more: true), child: const Text('Show more')),
        ],
      ),
    );
  }
}

const _months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/// "2026-12-27" or a full time -> "27 Dec 2026", in the phone's own time zone.
String day(String iso) {
  final d = DateTime.parse(iso).toLocal();
  return '${d.day} ${_months[d.month - 1]} ${d.year}';
}
