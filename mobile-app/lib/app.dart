import 'package:material_ui/material_ui.dart';

import 'screens/home.dart';
import 'screens/sign_in.dart';
import 'session.dart';
import 'widgets.dart';

class GurukulApp extends StatelessWidget {
  const GurukulApp({super.key, required this.session});
  final Session session;

  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'AI Gurukul',
    theme: ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF6D28D9))),
    home: ListenableBuilder(
      listenable: session,
      builder: (context, _) {
        if (session.starting) return const Scaffold(body: Center(child: CircularProgressIndicator()));
        if (session.problem case final problem?) return Scaffold(body: Problem(problem, retry: session.start));
        return session.me == null ? SignInScreen(session: session) : HomeScreen(session: session);
      },
    ),
  );
}
