# GlobeTrotter

GlobeTrotter is an Android-focused travel and country discovery application built with Expo, React Native, and TypeScript. It lets signed-in users browse countries, search and filter the country list, view country facts, save favourites, and choose a light or dark appearance.

## Project overview

The project is a mobile client with two external service integrations: DummyJSON for login and user-session validation, and REST Countries API v5 for country data. Authentication, country data, favourites, and theme preferences are managed in the app; there is no GlobeTrotter application server.

## Features

- **Login and registration:** Login uses DummyJSON authentication. Login and registration forms are validated with Zod through React Hook Form. Registration is simulated locally: it displays a success message after a short delay, but does not create an account with DummyJSON or another backend. Sign in with an existing DummyJSON account.
- **Authentication and session restoration:** The app stores the access token (and refresh token when provided) with Expo SecureStore. On launch it restores the access token and validates it through DummyJSON's `/auth/me` endpoint. Logging out clears the stored tokens.
- **Country discovery:** Browse countries loaded from REST Countries API v5. Country records are normalized and sorted by name.
- **Search and region filters:** Search by common name, official name, or capital, and filter by region. Active filters can be cleared.
- **Progressive list loading and refresh:** The home screen fetches the first page of countries, then requests another API page when the `FlatList` reaches the bottom. The requested page size is 15; offsets advance by the number of records actually returned. Pull-to-refresh fetches and replaces the first page.
- **Country details:** Open a country for its flag, region, country codes, capital, population, area, currencies, languages, time zones, calling codes, and bordering countries.
- **Favourites:** Add or remove countries from the home list, and view or remove saved countries in the Favourites tab. Favourites are persisted with AsyncStorage.
- **Profile and logout:** View the signed-in user's available name, username, email, and saved-country count; change appearance or log out.
- **Light and dark appearance:** Toggle the theme from Profile. The selected theme is persisted with AsyncStorage and applied to the app and navigation container.

## Screenshots

The following screenshots were captured from the running Android app.

| Screen | Filename |
| --- | --- |
| Login | `screenshots/Login.jpeg` |
| Register | `screenshots/Register.jpeg` |
| Home | `screenshots/Home.jpeg` |
| Country Details | `screenshots/Country Details.jpeg` |
| Favourites | `screenshots/Favourites.jpeg` |
| Profile | `screenshots/Profile.jpeg` |
| Dark Mode | `screenshots/Dark mode.jpeg` |

See [screenshots/README.md](./screenshots/README.md) for capture and naming instructions. No screenshot images have been fabricated or added.

## Technology stack

| Area | Technologies |
| --- | --- |
| Mobile framework | Expo SDK 58, React Native 0.88, React 19 |
| Language | TypeScript |
| Navigation | React Navigation 7 (native stack and bottom tabs) |
| State | Redux Toolkit and React Redux |
| Forms and validation | React Hook Form, `@hookform/resolvers`, Zod |
| Secure token storage | Expo SecureStore |
| Local preferences | React Native AsyncStorage |
| Icons | `@expo/vector-icons` (Feather and Ionicons) |
| Testing | Jest, `jest-expo`, React Native Testing Library |

Dependency versions are maintained in [package.json](./package.json).

## Application architecture

`App.tsx` creates the Redux provider, restores the theme, and renders the navigation container with the current theme. Feature-specific screens, state, and services live under `src/features/`. Shared UI components, navigation, and theme definitions are kept in their own directories.

### Folder structure

```text
.
├── App.tsx
├── app.json
├── index.ts
├── package.json
├── screenshots/
│   └── README.md
├── assets/
│   ├── android-icon-background.png
│   ├── android-icon-foreground.png
│   ├── android-icon-monochrome.png
│   ├── favicon.png
│   ├── icon.png
│   └── splash-icon.png
└── src/
    ├── app/
    │   ├── hooks.ts
    │   └── store.ts
    ├── components/
    │   ├── AppButton.tsx
    │   ├── AppTextInput.tsx
    │   ├── BrandHeader.tsx
    │   ├── FeedbackBanner.tsx
    │   ├── ScreenContainer.tsx
    │   ├── index.ts
    │   └── __tests__/
    │       └── AppButton.test.tsx
    ├── features/
    │   ├── auth/
    │   │   ├── authSlice.ts
    │   │   ├── components/AuthHeroCard.tsx
    │   │   ├── schemas/authSchemas.ts
    │   │   ├── schemas/__tests__/authSchemas.test.ts
    │   │   ├── screens/
    │   │   │   ├── AuthSuccessPlaceholderScreen.tsx
    │   │   │   ├── LoginScreen.tsx
    │   │   │   └── RegisterScreen.tsx
    │   │   └── services/
    │   │       ├── authService.ts
    │   │       └── tokenStorage.ts
    │   ├── countries/
    │   │   ├── countriesSlice.ts
    │   │   ├── __tests__/countriesSlice.test.ts
    │   │   ├── components/
    │   │   │   ├── CountryCard.tsx
    │   │   │   ├── RegionFilterChips.tsx
    │   │   │   ├── SearchBar.tsx
    │   │   │   └── index.ts
    │   │   ├── screens/
    │   │   │   ├── CountryDetailsScreen.tsx
    │   │   │   └── HomeScreen.tsx
    │   │   └── services/
    │   │       ├── countriesService.ts
    │   │       └── __tests__/countriesService.test.ts
    │   ├── favourites/
    │   │   ├── favouritesSlice.ts
    │   │   ├── screens/FavouritesScreen.tsx
    │   │   ├── services/favouritesStorage.ts
    │   │   └── __tests__/favouritesSlice.test.ts
    │   └── profile/screens/ProfileScreen.tsx
    ├── navigation/
    │   ├── AuthNavigator.tsx
    │   ├── MainTabNavigator.tsx
    │   ├── RootNavigator.tsx
    │   └── types.ts
    ├── theme/
    │   ├── colors.ts
    │   ├── index.ts
    │   ├── spacing.ts
    │   ├── themeSlice.ts
    │   ├── themeStorage.ts
    │   ├── typography.ts
    │   └── useAppTheme.ts
    └── types/
        ├── auth.ts
        └── country.ts
```

### Navigation structure

Navigation uses typed React Navigation stacks and tabs:

```text
Root native stack
├── SessionRestore
├── Auth
│   └── Auth native stack
│       ├── Login
│       └── Register
└── MainTabs
    ├── Home
    ├── Favourites
    └── Profile

CountryDetails is a root-stack screen opened from a country item.
```

The root navigator shows a restoration screen while it checks the saved session, then selects the authenticated tabs or the authentication stack.

## State management

The Redux Toolkit store is configured in `src/app/store.ts`. Typed dispatch and selector hooks are defined in `src/app/hooks.ts`.

- **Authentication (`auth`):** Tracks the current user, in-memory access token, loading/error state, and whether session restoration is complete. Async thunks handle login, session restoration, and logout.
- **Countries (`countries`):** Holds the fetched catalog, visible/filtered results, search query, selected region, pagination flags, and errors. Search and region filtering are applied locally to the loaded list.
- **Favourites (`favourites`):** Holds saved country objects and their normalized country codes. Actions add, remove, or toggle a favourite, preventing duplicate country codes. Listener middleware persists changes to AsyncStorage.
- **Theme (`theme`):** Holds the current light/dark mode and restoration/error state. Theme actions are persisted to AsyncStorage through listener middleware.

## API integration

### DummyJSON Authentication

The authentication service in `src/features/auth/services/authService.ts` calls:

- `POST https://dummyjson.com/auth/login` with the username and password. The request asks for a 60-minute token.
- `GET https://dummyjson.com/auth/me` with the access token as a Bearer token when restoring a saved session.

Registration does not call DummyJSON. It is a client-side demonstration flow; newly entered registration details are not submitted to or stored by an account service.

### REST Countries API v5

The country service in `src/features/countries/services/countriesService.ts` calls the REST Countries v5 API to:

- Fetch country-list pages using the requested country fields, page limit, and offset.
- Fetch an individual country's details by ISO alpha-2 code.

Requests send an Authorization Bearer header. If the service requires a key for your use, provide it using the environment variable below. The source contains a demonstration fallback when the variable is absent; that fallback should not be relied on as a production credential.

## Data persistence and security

- **Authentication tokens:** Access and refresh tokens are stored with Expo SecureStore when the platform reports it is available. The access token is checked with `/auth/me` during session restoration. If SecureStore is unavailable, the service does not persist the token.
- **Favourites and theme:** Saved countries and the selected theme are stored with AsyncStorage. AsyncStorage is application storage, not encrypted credential storage; do not store passwords or secret keys there.
- **Public environment variables:** Expo substitutes `EXPO_PUBLIC_` variables into the client bundle. Anyone who can inspect the built app may be able to recover their values. Do not put private credentials in this variable or commit a real key. For production use of a secret API credential, use a backend/proxy that keeps the credential server-side.

## Installation and setup

### Prerequisites

- Node.js and npm.
- An Android device or Android emulator.
- Expo Go compatible with this project's Expo SDK, or an Android development build.
- A REST Countries API key if required for the API account or access plan you use.

### Clone and install

```bash
git clone https://github.com/muthu-24/GlobeTrotter.git
cd GlobeTrotter
npm install
```

### Configure the environment

Create a `.env` file in the project root if you need to supply a REST Countries API key:

```dotenv
EXPO_PUBLIC_REST_COUNTRIES_API_KEY=your_api_key_here
```

Replace the placeholder locally; do not commit a real credential. The repository's `.gitignore` excludes `.env` files. Because this variable is public in a client app, it is not suitable for protecting a private key.

Restart Expo after changing environment variables so the development bundle can pick them up.

### Start the app

```bash
npm start
```

Then open the project on your Android device/emulator from the Expo development interface, or use:

```bash
npm run android
```

The package also defines `npm run ios` and `npm run web` scripts.

## Testing

Run the Jest suite:

```bash
npm test -- --runInBand
```

Run the TypeScript check:

```bash
npx tsc --noEmit
```

**Latest verified result in this workspace:** 5 Jest suites passed, 11 tests passed; `npx tsc --noEmit` passed. The tests cover AppButton interaction/loading behavior, login-schema validation, favourites reducer actions, and country pagination behavior.

## Design decisions and limitations

- The application keeps feature code grouped by domain and shares reusable UI components, theme values, and typed navigation definitions.
- Country data is fetched one API page at a time as the user scrolls. Search and region filters apply to pages loaded so far; when a filter has no matches but more pages are available, the empty state offers a load-more action.
- Country details are fetched separately when the details screen opens.
- Registration is simulated and does not create a usable DummyJSON account. Login requires credentials accepted by DummyJSON.
- The login request asks for a 60-minute token. There is no automatic refresh-token flow; session restoration validates the access token through `/auth/me`.
- Favourites and appearance preferences persist locally, but the country catalog is not cached for offline browsing.
- API availability and any required API credentials depend on the external services. A client-side `EXPO_PUBLIC_` key cannot be treated as secret.

## Author and repository

- **GitHub repository owner:** [@muthu-24](https://github.com/muthu-24)
- **Repository:** [muthu-24/GlobeTrotter](https://github.com/muthu-24/GlobeTrotter)

No separate author name is specified in the project documentation.
