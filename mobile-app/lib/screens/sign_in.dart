import 'package:material_ui/material_ui.dart';

import '../api.dart';
import '../session.dart';

/// Phone, email or student ID with a password, then the code when two-step sign-in is on.
class SignInScreen extends StatefulWidget {
  const SignInScreen({super.key, required this.session});
  final Session session;

  @override
  State<SignInScreen> createState() => _SignInScreenState();
}

class _SignInScreenState extends State<SignInScreen> {
  final _who = TextEditingController(),
      _password = TextEditingController(),
      _school = TextEditingController(),
      _code = TextEditingController();
  Json? _second;
  String? _problem;
  bool _busy = false;

  @override
  void dispose() {
    for (final c in [_who, _password, _school, _code]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _go() async {
    setState(() {
      _busy = true;
      _problem = null;
    });
    try {
      final second = _second;
      _second = second == null
          ? await widget.session.signIn(_who.text.trim(), _password.text, _school.text.trim())
          : await widget.session.verify(second['challenge'] as String, _code.text.trim());
    } on ApiProblem catch (e) {
      _problem = e.message;
    }
    _busy = false;
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final second = _second, devCode = second?['devCode'];
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: AutofillGroup(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: 14,
                  children: [
                    Text('AI Gurukul', style: Theme.of(context).textTheme.headlineMedium, textAlign: TextAlign.center),
                    if (second == null) ...[
                      TextField(
                        controller: _who,
                        autofillHints: const [AutofillHints.username],
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(labelText: 'Phone, email or student ID', border: OutlineInputBorder()),
                      ),
                      TextField(
                        controller: _password,
                        obscureText: true,
                        autofillHints: const [AutofillHints.password],
                        textInputAction: TextInputAction.next,
                        decoration: const InputDecoration(labelText: 'Password', border: OutlineInputBorder()),
                      ),
                      TextField(
                        controller: _school,
                        textCapitalization: TextCapitalization.characters,
                        decoration: const InputDecoration(
                          labelText: 'School code',
                          helperText: 'Only needed with a student ID',
                          border: OutlineInputBorder(),
                        ),
                      ),
                    ] else ...[
                      Text('Enter the code sent to ${second['sentTo']}.${devCode == null ? '' : ' Test code: $devCode'}'),
                      TextField(
                        controller: _code,
                        keyboardType: TextInputType.number,
                        maxLength: 6,
                        autofillHints: const [AutofillHints.oneTimeCode],
                        decoration: const InputDecoration(labelText: 'Code', border: OutlineInputBorder()),
                      ),
                    ],
                    if (_problem case final problem?) Text(problem, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                    FilledButton(onPressed: _busy ? null : _go, child: Text(second == null ? 'Sign in' : 'Continue')),
                    if (second != null) TextButton(onPressed: () => setState(() => _second = null), child: const Text('Back')),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
