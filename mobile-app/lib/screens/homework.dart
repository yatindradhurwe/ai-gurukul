import 'package:material_ui/material_ui.dart';

import '../api.dart';
import '../session.dart';
import '../widgets.dart';

class HomeworkList extends StatelessWidget {
  const HomeworkList({super.key, required this.session});
  final Session session;

  @override
  Widget build(BuildContext context) => PagedList(
    api: session.api,
    service: 'learning',
    path: '/homework',
    empty: 'No homework yet.',
    item: (h, reload) => Card(
      child: ListTile(
        title: Text(h['title'] as String),
        subtitle: Text('${h['subject']} · ${h['classLabel']} · due ${day(h['dueOn'] as String)}'),
        trailing: const Icon(Icons.chevron_right),
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => HomeworkScreen(session: session, id: h['id'] as String),
          ),
        ),
      ),
    ),
  );
}

/// The task, the answers handed in, and for a student a box to hand in their own.
class HomeworkScreen extends StatefulWidget {
  const HomeworkScreen({super.key, required this.session, required this.id});
  final Session session;
  final String id;

  @override
  State<HomeworkScreen> createState() => _HomeworkScreenState();
}

class _HomeworkScreenState extends State<HomeworkScreen> {
  final _answer = TextEditingController();
  Json? _work;
  String? _problem;
  bool _busy = false;

  @override
  void initState() {
    super.initState();
    _run();
  }

  @override
  void dispose() {
    _answer.dispose();
    super.dispose();
  }

  /// Does something, if asked, and loads the homework again.
  Future<void> _run([Future<void> Function()? change]) async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      await change?.call();
      _work = await widget.session.api.get('learning', '/homework/${widget.id}') as Json;
    } on ApiProblem catch (e) {
      _problem = e.message;
    }
    _busy = false;
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final work = _work, isStudent = widget.session.me?['studentId'] != null;
    if (work == null) {
      return Scaffold(
        appBar: AppBar(),
        body: _problem == null ? const Center(child: CircularProgressIndicator()) : Problem(_problem!, retry: _run),
      );
    }
    final answers = (work['submissions'] as List).cast<Json>();
    final marked = answers.any((a) => a['marks'] != null);
    return Scaffold(
      appBar: AppBar(title: Text(work['title'] as String)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('${work['subject']} · ${work['classLabel']} · due ${day(work['dueOn'] as String)} · ${work['maxMarks']} marks'),
          const SizedBox(height: 12),
          Text(work['instructions'] as String),
          const Divider(height: 32),
          if (answers.isEmpty) const Text('Nothing handed in yet.'),
          for (final a in answers)
            Card(
              child: ListTile(
                title: Text(a['studentName'] as String),
                subtitle: Text(
                  '${a['text']}\n${a['marks'] == null ? 'Not marked yet' : 'Marks: ${a['marks']} of ${work['maxMarks']}. ${a['remark']}'}',
                ),
                trailing: a['late'] == true ? const Text('Late') : null,
              ),
            ),
          if (isStudent && !marked) ...[
            const SizedBox(height: 12),
            TextField(
              controller: _answer,
              minLines: 4,
              maxLines: 12,
              onChanged: (_) => setState(() {}),
              decoration: const InputDecoration(labelText: 'Your answer', border: OutlineInputBorder()),
            ),
            const SizedBox(height: 8),
            FilledButton(
              onPressed: _busy || _answer.text.trim().isEmpty
                  ? null
                  : () => _run(() async {
                      await widget.session.api.put('learning', '/homework/${widget.id}/submission', {'text': _answer.text.trim()});
                      _answer.clear();
                    }),
              child: Text(answers.isEmpty ? 'Hand in' : 'Hand in again'),
            ),
          ],
          if (_problem case final problem?) Text(problem, style: TextStyle(color: Theme.of(context).colorScheme.error)),
        ],
      ),
    );
  }
}
