import 'dart:convert';

import 'package:ai_gurukul/api.dart';
import 'package:ai_gurukul/app.dart';
import 'package:ai_gurukul/session.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:material_ui/material_ui.dart';

class MemoryStore implements TokenStore {
  MemoryStore([this.token]);
  String? token;
  @override
  Future<String?> read() async => token;
  @override
  Future<void> write(String? t) async => token = t;
}

/// Plays the gateway. Refresh tokens work once, like the real ones.
class Gateway {
  int refreshes = 0;
  String good = 'r0', access = 'a0';
  bool read = false;
  final calls = <http.Request>[];

  Json tokens() => {
    'status': 'signed_in',
    'accessToken': access = 'a${refreshes + 1}',
    'refreshToken': good = 'r${++refreshes}',
    'expiresIn': 900,
    'panel': 'student',
  };

  Future<http.Response> answer(http.Request r) async {
    calls.add(r);
    final body = r.body.isEmpty ? null : jsonDecode(r.body);
    final path = r.url.path;
    http.Response say(Object o, [int status = 200]) => http.Response.bytes(utf8.encode(jsonEncode(o)), status);
    http.Response problem(int status, String message) => say({
      'error': {'code': 'x', 'message': message, 'details': <String, dynamic>{}},
    }, status);
    if (path == '/core/v1/auth/login') return body['password'] == 'right' ? say(tokens()) : problem(401, 'Wrong password.');
    if (path == '/core/v1/auth/refresh') return body['refreshToken'] == good ? say(tokens()) : problem(401, 'Over.');
    if (r.headers['Authorization'] != 'Bearer $access') return problem(401, 'No token.');
    return switch (path) {
      '/core/v1/me' => say({
        'name': 'आशा Verma',
        'phone': '9876543210',
        'email': null,
        'studentId': 's1',
        'mustChangePassword': false,
        'permissions': ['learning.view'],
        'active': {'schoolId': 'x', 'schoolName': 'Demo School', 'roleName': 'Student'},
      }),
      '/learning/v1/homework' => say({
        'items': [
          {'id': 'h1', 'title': 'Read chapter 2', 'subject': 'Science', 'classLabel': '9-A', 'dueOn': '2026-12-30'},
        ],
        'nextCursor': null,
        'total': 1,
      }),
      '/notifications/v1/inbox' => say({
        'items': [
          {
            'id': 'm1',
            'title': 'Holiday on Friday',
            'body': '',
            'fromName': 'Principal',
            'createdAt': '2026-12-26T10:00:00Z',
            'read': read,
          },
        ],
        'nextCursor': null,
        'total': 1,
      }),
      '/notifications/v1/inbox/read' => () {
        read = true;
        return http.Response('', 204);
      }(),
      '/core/v1/auth/logout' => http.Response('', 204),
      _ => problem(404, 'Not found.'),
    };
  }

  Session session([String? token]) => Session(Api('http://gateway', MemoryStore(token), client: MockClient(answer)));
}

void main() {
  testWidgets('sign in, homework, messages, sign out', (t) async {
    final g = Gateway(), s = g.session();
    await s.start();
    await t.pumpWidget(GurukulApp(session: s));
    final fields = find.byType(TextField);
    await t.enterText(fields.at(0), '9876543210');
    await t.enterText(fields.at(1), 'wrong');
    await t.tap(find.text('Sign in'));
    await t.pumpAndSettle();
    expect(find.text('Wrong password.'), findsOneWidget);
    await t.enterText(fields.at(1), 'right');
    await t.tap(find.text('Sign in'));
    await t.pumpAndSettle();
    expect(find.text('Read chapter 2'), findsOneWidget);

    await t.tap(find.text('Messages'));
    await t.pumpAndSettle();
    await t.tap(find.text('Mark as read'));
    await t.pumpAndSettle();
    expect(find.text('Holiday on Friday'), findsOneWidget);
    expect(find.text('Mark as read'), findsNothing);

    await t.tap(find.text('Profile'));
    await t.pumpAndSettle();
    expect(find.text('आशा Verma'), findsOneWidget);
    await t.tap(find.text('Sign out'));
    await t.pumpAndSettle();
    expect(find.text('Sign in'), findsOneWidget);
    expect(await s.api.store.read(), isNull);
  });

  test('calls at the same time refresh only once', () async {
    final g = Gateway(), s = g.session('r0');
    await Future.wait([for (var i = 0; i < 5; i++) s.api.get('core', '/me')]);
    expect(g.refreshes, 1);
    expect(g.calls.every((c) => c.headers['X-Client'] == 'mobile'), isTrue);
  });

  test('a refresh token that is over signs out', () async {
    final s = Gateway().session('old');
    await s.start();
    expect((s.me, s.problem, await s.api.store.read()), (null, null, null));
  });

  test('no connection keeps the person signed in', () async {
    final store = MemoryStore('r0');
    final s = Session(Api('http://gateway', store, client: MockClient((_) => throw http.ClientException('down'))));
    await s.start();
    expect((s.problem, store.token), ('No connection. Check your internet and try again.', 'r0'));
  });
}
