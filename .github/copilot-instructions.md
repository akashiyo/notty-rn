# Copilot instructions

## Project overview

Notty is an Expo/React Native application using TypeScript and Expo Router. The
current repository is still close to the Expo starter: the route entry points
are [`src/app/index.tsx`](../src/app/index.tsx) and
[`src/app/_layout.tsx`](../src/app/_layout.tsx), and the rest of the note-taking
feature set is to be built around them.

The product direction is a multi-screen smart notebook:

- a searchable note list showing title, excerpt, and date;
- note detail and note editing/creation flows, with confirmed deletion;
- local persistence across app restarts;
- at least two AI actions (for example summarizing, correcting, rewriting,
  translating, extracting tasks, or suggesting tags);
- mock mode, explicit loading/error states, and proposal-based AI results that
  the user can accept or reject.

Keep route screens in `src/app/`. Put reusable UI in `components/`, note and AI
storage/integration in `services/`, and shared models/helpers in `types/` or
`utils/`. Keep prompt definitions in one dedicated module rather than
embedding them in screens or components.

## Commands

The repository uses npm (`package-lock.json` is present; there is no
`bun.lock`). Install dependencies with:

```bash
npm install
```

Run the app with:

```bash
npm run start
npm run android
npm run ios
npm run web
```

Run linting with:

```bash
npm run lint
# equivalent: npx expo lint
```

There is no test runner or test script configured yet. There is also no
`tsconfig.json` or typecheck script in the current starter. If tests are added,
document the chosen runner and its single-test command here; do not assume a
test command that is not present.

Before declaring a change complete, run the available lint command and, once
TypeScript configuration exists, `npx tsc --noEmit`.

## Architecture and Expo constraints

- Expo SDK is `~58.0.26`; consult the matching
  [Expo SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) before
  using or changing Expo, React Native, or Expo Router APIs.
- Expo Router is file-based: every screen under `src/app/` is a route and
  `_layout.tsx` owns navigator-level setup. Use `Link`, `router`, and
  `useLocalSearchParams` from `expo-router`.
- Keep platform-independent application logic outside route files. A storage
  service should own serialization and persistence; an AI service should own
  mock/real provider selection, request lifecycle, and response validation.
- Do not create or hand-edit `ios/` or `android/`; native folders are generated
  and native behavior belongs in `app.json` or a config plugin.
- Prefer Expo-supported modules and use `npx expo install <package>` for Expo
  dependencies so versions stay compatible with SDK 58. A native dependency
  requires a development build rather than assuming it works in Expo Go.
- Preserve the existing `app.json` choices: portrait orientation, automatic
  system color scheme, typed routes, and the React Compiler experiment.

## Repository-specific conventions

- Keep user-visible AI output separate from the saved note until the user
  explicitly accepts it. Never silently overwrite note content with an AI
  response.
- Treat empty notes, long text, empty/malformed AI responses, persistence
  failures, and provider failures as normal error paths with visible feedback.
- Make mock mode deterministic and usable without credentials or network
  access. Keep the provider boundary behind the AI service so screens do not
  branch on provider implementation details.
- Use typed note and AI result models at service boundaries. Validate
  structured responses (especially proposed tags or tasks) before rendering or
  saving them.
- Keep date formatting and search/filter behavior in reusable helpers so list
  and detail screens share the same semantics.
- Use mobile-first React Native primitives and preserve cross-platform behavior;
  avoid web-only elements in route screens unless the implementation is
  deliberately guarded. The starter currently contains placeholder `<div>`
  elements that should be replaced with React Native components when screens
  are implemented.
- `ios/`, `android/`, `.expo/`, and `.vscode/` are ignored/generated or local
  directories. Do not add generated native output or editor settings to
  feature changes.
