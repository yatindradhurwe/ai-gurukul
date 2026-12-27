import 'package:flutter/widgets.dart';

import 'api.dart';
import 'app.dart';
import 'config.dart';
import 'session.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(GurukulApp(session: Session(Api(apiUrl, KeychainStore()))..start()));
}
