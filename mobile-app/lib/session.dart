import 'package:flutter/foundation.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import 'api.dart';

class KeychainStore implements TokenStore {
  static const _storage = FlutterSecureStorage();
  static const _key = 'refresh_token';
  @override
  Future<String?> read() => _storage.read(key: _key);
  @override
  Future<void> write(String? token) => token == null ? _storage.delete(key: _key) : _storage.write(key: _key, value: token);
}

/// Who is signed in. The screens listen to it.
class Session extends ChangeNotifier {
  Session(this.api) {
    api.onSignedOut = () => _set(null);
  }

  final Api api;
  bool starting = true;

  /// Why the start failed, when it was not because of the sign-in.
  String? problem;

  /// The answer of core-service's GET /v1/me, or null when nobody is signed in.
  Json? me;

  Json? get active => me?['active'] as Json?;
  bool can(String permission) => (me?['permissions'] as List? ?? const []).contains(permission);

  Future<void> start() async {
    problem = null;
    try {
      if (await api.refresh()) me = await api.get('core', '/me') as Json;
    } on ApiProblem catch (e) {
      if (e.status != 401) problem = e.message;
    }
    starting = false;
    notifyListeners();
  }

  /// Returns the second step when one is needed, otherwise null.
  Future<Json?> signIn(String identifier, String password, String schoolCode) =>
      _finish(api.signIn('login', {'identifier': identifier, 'password': password, if (schoolCode.isNotEmpty) 'schoolCode': schoolCode}));

  Future<Json?> verify(String challenge, String code) => _finish(api.signIn('2fa/verify', {'challenge': challenge, 'code': code}));

  Future<Json?> _finish(Future<Json> call) async {
    final answer = await call;
    if (answer['status'] == 'two_step') return answer;
    await api.keep(answer);
    _set(await api.get('core', '/me') as Json);
    return null;
  }

  Future<void> signOut() async {
    try {
      await api.post('core', '/auth/logout');
    } on ApiProblem {
      // The phone forgets the person even when the service cannot be reached.
    }
    await api.forget();
    _set(null);
  }

  void _set(Json? value) {
    me = value;
    problem = null;
    notifyListeners();
  }
}
