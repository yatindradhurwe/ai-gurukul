/// The API gateway. 10.0.2.2 is the computer itself, seen from the Android emulator.
/// Change it when building: flutter build apk --dart-define=API_URL=https://api.example.in
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8000');
