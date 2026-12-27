import 'package:material_ui/material_ui.dart';

import '../api.dart';
import '../session.dart';
import '../widgets.dart';

class InboxList extends StatelessWidget {
  const InboxList({super.key, required this.session});
  final Session session;

  Future<void> _read(BuildContext context, Json message, Future<void> Function() reload) async {
    final says = ScaffoldMessenger.of(context);
    try {
      await session.api.post('notifications', '/inbox/read', {
        'ids': [message['id']],
      });
      await reload();
    } on ApiProblem catch (e) {
      says.showSnackBar(SnackBar(content: Text(e.message)));
    }
  }

  @override
  Widget build(BuildContext context) => PagedList(
    api: session.api,
    service: 'notifications',
    path: '/inbox',
    empty: 'Notices from your school will show here.',
    item: (m, reload) {
      final read = m['read'] == true;
      return Card(
        child: ListTile(
          title: Text(m['title'] as String, style: TextStyle(fontWeight: read ? FontWeight.normal : FontWeight.bold)),
          subtitle: Text([m['body'], '${m['fromName']} · ${day(m['createdAt'] as String)}'].where((t) => t != '').join('\n')),
          trailing: read ? null : TextButton(onPressed: () => _read(context, m, reload), child: const Text('Mark as read')),
        ),
      );
    },
  );
}
