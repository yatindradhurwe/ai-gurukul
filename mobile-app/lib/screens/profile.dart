import 'package:material_ui/material_ui.dart';

import '../session.dart';

class Profile extends StatelessWidget {
  const Profile({super.key, required this.session});
  final Session session;

  @override
  Widget build(BuildContext context) {
    final me = session.me!, active = session.active;
    final rows = {
      'Name': me['name'],
      'Role': active?['roleName'],
      'School': active?['schoolName'],
      'Phone': me['phone'],
      'Email': me['email'],
    };
    return ListView(
      padding: const EdgeInsets.all(12),
      children: [
        if (me['mustChangePassword'] == true)
          const Card(
            child: ListTile(leading: Icon(Icons.info_outline), title: Text('Please change your password on the website.')),
          ),
        for (final MapEntry(:key, :value) in rows.entries)
          if (value != null) ListTile(title: Text(key), subtitle: Text('$value')),
        const SizedBox(height: 12),
        OutlinedButton(onPressed: session.signOut, child: const Text('Sign out')),
      ],
    );
  }
}
