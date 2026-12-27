import 'package:material_ui/material_ui.dart';

import '../session.dart';
import 'homework.dart';
import 'inbox.dart';
import 'profile.dart';

typedef _Tab = ({String label, IconData icon, Widget Function() screen});

/// The tabs a person may use. The services check every right again.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.session});
  final Session session;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _at = 0;

  @override
  Widget build(BuildContext context) {
    final s = widget.session, inSchool = s.active?['schoolId'] != null;
    final tabs = <_Tab>[
      if (inSchool && s.can('learning.view')) (label: 'Homework', icon: Icons.menu_book_outlined, screen: () => HomeworkList(session: s)),
      if (inSchool) (label: 'Messages', icon: Icons.notifications_outlined, screen: () => InboxList(session: s)),
      (label: 'Profile', icon: Icons.person_outline, screen: () => Profile(session: s)),
    ];
    final at = _at.clamp(0, tabs.length - 1);
    return Scaffold(
      appBar: AppBar(title: Text(tabs[at].label)),
      body: KeyedSubtree(key: ValueKey(tabs[at].label), child: tabs[at].screen()),
      bottomNavigationBar: tabs.length < 2
          ? null
          : NavigationBar(
              selectedIndex: at,
              onDestinationSelected: (i) => setState(() => _at = i),
              destinations: [for (final t in tabs) NavigationDestination(icon: Icon(t.icon), label: t.label)],
            ),
    );
  }
}
