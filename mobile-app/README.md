# mobile-app

The AI Gurukul app for Android and iPhone, made with Flutter. This is a **base**: sign-in, homework, messages and profile work with the real services. Everything else is still to come.

| Tab | What works |
|---|---|
| Homework | List, details, handing in for students, marks |
| Messages | Notices of the school, mark as read |
| Profile | Name, role, school, sign out |

## Run

Needs [Flutter](https://docs.flutter.dev/get-started) 3.50 or later. Start the platform first (`docker compose up` in the top folder), then:

```bash
flutter pub get
flutter run                                                # Android emulator
flutter run --dart-define=API_URL=http://localhost:8000    # iPhone simulator
flutter build apk --dart-define=API_URL=https://api.example.in
```

Checks: `flutter analyze` and `flutter test`. How it works: [AGENTS.md](AGENTS.md).

## Not built yet

Sign-in with a phone code, forgotten or changed password, switching school or role, push messages, Joy, attendance and timetable, Hindi, working without internet, the app's icon and store pages.
