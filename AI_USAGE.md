# AI Usage Declaration – GlobeTrotter

## 1. Overview

AI tools were used as supporting tools during the planning, design, implementation, debugging, testing, and documentation of the GlobeTrotter mobile application. They assisted with understanding technical concepts, generating implementation suggestions, resolving development issues, and improving project documentation.

The final implementation decisions, feature selection, testing, and project verification were reviewed and carried out by the student.

## 2. AI Tools Used

| Tool | Purpose |
| --- | --- |
| ChatGPT | Understanding assignment requirements, planning the application architecture, learning technical concepts, preparing development prompts, troubleshooting, reviewing implementation approaches, and preparing documentation. |
| Antigravity AI Agent | Assisting with implementation of React Native components, screens, Redux logic, API integration, navigation, persistence, and automated tests. |
| Figma AI / Figma tools | Supporting the creation and refinement of the application's UI screen designs. |
| GitHub Copilot SDK in VS Code | Assisting with repository code changes and debugging, including Jest setup and tests, API pagination, ESLint fixes, implementation review, and project documentation. |

## 3. Areas Where AI Assistance Was Used

### Planning and Architecture

- Discussing the assignment requirements and selecting the application technology stack.
- Planning the feature-based project structure.
- Understanding authentication, navigation, state management, API integration, and data persistence.
- Planning the application screens and user flows.

### UI/UX Design

- Exploring screen layouts and visual design ideas.
- Creating and refining the Login, Register, Home, Country Details, Favourites, and Profile screens.
- Reviewing design consistency, spacing, colours, and navigation patterns.

### Implementation Assistance

- Assisting with React Native and TypeScript implementation.
- Developing authentication screens and integrating DummyJSON authentication.
- Implementing country discovery using REST Countries API v5.
- Implementing country details, search, filtering, and API-backed infinite scrolling.
- Implementing favourites using Redux Toolkit and AsyncStorage.
- Implementing secure authentication token storage using Expo SecureStore.
- Implementing profile functionality and light/dark theme preferences.

### Debugging and Testing

- Investigating implementation errors and development environment issues.
- Assisting with TypeScript and React Native troubleshooting.
- Resolving ESLint diagnostics, including React hook and style issues.
- Preparing and reviewing Jest tests for authentication validation, favourites state management, and reusable UI components.
- Reviewing test results and resolving reported issues.

### Documentation

- Assisting with the preparation and refinement of the `README.md` file.
- Documenting application architecture, features, technology choices, and setup instructions.
- Preparing screenshot documentation.

## 4. Student Contributions and Responsibilities

The student was responsible for:

- Understanding the assignment requirements and deciding the application's features and technology stack.
- Reviewing AI-generated suggestions and deciding which implementation approaches to use.
- Setting up the Expo development environment and project repository.
- Running the application and testing its functionality on an Android device.
- Verifying authentication, country discovery, country details, favourites, profile, and theme functionality.
- Reviewing test results and checking TypeScript compilation.
- Capturing application screenshots.
- Managing Git commits and pushing project changes to GitHub.
- Reviewing and preparing the final project documentation.

AI-generated suggestions and code were reviewed and tested during development rather than being accepted without verification.

## 5. Important Implementation Decisions

The following decisions were made and verified during development:

- Expo with React Native and TypeScript was selected as the mobile application technology stack.
- React Navigation separates the authentication stack and the authenticated tab navigation; country details are presented from the root stack.
- Redux Toolkit manages authentication, countries, favourites, and theme state in feature-specific slices.
- DummyJSON is used for login and session validation. Registration is simulated locally because newly registered users are not persisted by the service.
- REST Countries API v5 supplies the country list and country details. The app requests country-list pages of 15 as the user scrolls, using response metadata and the returned record count to track pagination.
- Expo SecureStore is used for authentication tokens, while AsyncStorage stores favourites and theme preferences.
- Jest, `jest-expo`, and React Native Testing Library are used for focused tests of UI behavior and application logic.
