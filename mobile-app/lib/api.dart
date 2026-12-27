import 'dart:async';
import 'dart:convert';
import 'dart:io';

import 'package:http/http.dart' as http;

typedef Json = Map<String, dynamic>;

/// A problem a service told us about, with words that can be shown as they are.
class ApiProblem implements Exception {
  const ApiProblem(this.status, this.code, this.message);
  final int status;
  final String code, message;
  @override
  String toString() => message;
}

/// Where the refresh token is kept: the phone's keychain, or memory in tests.
abstract class TokenStore {
  Future<String?> read();
  Future<void> write(String? token);
}

/// Calls the services through the gateway, and gets a new access token when the old one is over.
class Api {
  Api(this.base, this.store, {http.Client? client}) : _http = client ?? http.Client();

  final String base;
  final TokenStore store;
  final http.Client _http;

  /// Called when the person must sign in again.
  void Function()? onSignedOut;

  String _access = '';
  DateTime _until = DateTime(0);
  Future<bool>? _refreshing;

  Future<dynamic> get(String service, String path) => _call('GET', service, path);
  Future<dynamic> post(String service, String path, [Object body = const <String, dynamic>{}]) => _call('POST', service, path, body);
  Future<dynamic> put(String service, String path, Object body) => _call('PUT', service, path, body);

  /// Sign-in calls have no token yet.
  Future<Json> signIn(String path, Json body) async => await _send('POST', 'core', '/auth/$path', body) as Json;

  Future<void> keep(Json tokens) async {
    _access = tokens['accessToken'] as String;
    _until = DateTime.now().add(Duration(seconds: (tokens['expiresIn'] as int) - 30));
    await store.write(tokens['refreshToken'] as String?);
  }

  Future<void> forget() async {
    _access = '';
    _until = DateTime(0);
    await store.write(null);
  }

  /// One at a time: a refresh token works only once, so two calls must not send the same one.
  Future<bool> refresh() => _refreshing ??= _refresh().whenComplete(() => _refreshing = null);

  Future<bool> _refresh() async {
    final token = await store.read();
    if (token == null) return false;
    try {
      await keep(await signIn('refresh', {'refreshToken': token}));
      return true;
    } on ApiProblem catch (e) {
      if (e.status != 401) rethrow;
      await forget();
      return false;
    }
  }

  Future<dynamic> _call(String method, String service, String path, [Object? body]) async {
    if (DateTime.now().isAfter(_until) && !await refresh()) _signedOut();
    try {
      return await _send(method, service, path, body, _access);
    } on ApiProblem catch (e) {
      if (e.status != 401) rethrow;
      if (!await refresh()) _signedOut();
      return _send(method, service, path, body, _access);
    }
  }

  Never _signedOut() {
    onSignedOut?.call();
    throw const ApiProblem(401, 'auth.signed_out', 'Please sign in again.');
  }

  Future<dynamic> _send(String method, String service, String path, Object? body, [String token = '']) async {
    final request = http.Request(method, Uri.parse('$base/$service/v1$path'))..headers['X-Client'] = 'mobile';
    if (token.isNotEmpty) request.headers['Authorization'] = 'Bearer $token';
    if (body != null) {
      request.headers['Content-Type'] = 'application/json';
      request.body = jsonEncode(body);
    }
    final http.Response r;
    try {
      r = await http.Response.fromStream(await _http.send(request)).timeout(const Duration(seconds: 30));
    } on SocketException {
      throw const ApiProblem(0, 'network', 'No connection. Check your internet and try again.');
    } on http.ClientException {
      throw const ApiProblem(0, 'network', 'No connection. Check your internet and try again.');
    } on TimeoutException {
      throw const ApiProblem(0, 'network', 'This is taking too long. Please try again.');
    }
    if (r.statusCode == 204) return null;
    Object? answer;
    try {
      answer = jsonDecode(utf8.decode(r.bodyBytes));
    } on FormatException {
      answer = null;
    }
    if (r.statusCode < 400) return answer;
    if (answer case {'error': {'code': final String code, 'message': final String message}}) {
      throw ApiProblem(r.statusCode, code, message);
    }
    throw ApiProblem(r.statusCode, 'network', 'The service is not answering. Please try again in a minute.');
  }
}
