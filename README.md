# PassMan Demo

PassMan Demo is a React portfolio project with a browser-only sample vault and a separate Express + MongoDB workspace for editing fictional records.

## Highlights

- Password and secure note vault with create, edit, delete, and search flows
- Comfortable dashboard cards for portfolio presentation and compact list views for scale
- Route-backed modals for add, edit, and destructive confirmation states
- Deterministic `demo` and `stress` seed modes for portfolio screenshots and scale testing
- Website logos powered by `logo.dev` when available, with graceful fallbacks
- Ranked, multi-word search across logins and notes with type filters and incremental rendering
- Browser-local favorites shared across dashboard cards, collection views and search
- A password strength meter that loads only when the editor needs it

## Try the demo

[Open the local dashboard](https://passmandemo.herokuapp.com/dashboard) to browse a fictional photographer’s 8 logins, 6 notes and 3 wallet cards. Try **cloud 0627** in the [wallet](https://passmandemo.herokuapp.com/wallet), then star the result and open **Favorites**. The demo only has four-digit card suffixes. It has no payment functionality. Password examples are fictional public strings.

The root, dashboard, notes, passwords, favorites, search and wallet routes work without a database. They never fetch shared records. Favorites start with one of each kind, remember an intentionally empty list and store only typed IDs in a separate browser preference.

[Explore a sample vault](https://passmandemo.herokuapp.com/tour) without setting up a database. The tour uses the same ranked search and favorite controls as the main app. Its fictional records and stars stay in memory. Select **studio** to compare an exact title with a site prefix and a note body match, or **cafe** to try accent-insensitive search.

Use fictional data only. [The shared editor](https://passmandemo.herokuapp.com/shared/dashboard) has no per-user isolation. Anyone using it can open and modify its sample entries. It is unsuitable for storing real credentials.

The production server serves the tour even when MongoDB is unavailable. Shared API requests return a temporary 503 response until the connection is ready. If a database is configured, initial connection failures retry with a delay that doubles from five seconds to one minute.

### In the shared editor

1. Star a login and a note. Open **Favorites** from the dashboard or sidebar to see them together.
2. Press **Ctrl+K** or **⌘K** to search all items. Try a site and username together. Use the type buttons to narrow results and **Escape** to clear them.
3. Toggle **Comfortable** or **Compact** to change the cards, then edit a result in place.

Search works in memory on the records fetched from the app API. It checks sites, usernames, attached notes, titles, and note bodies. It skips password values. The app no longer sends these records to a separate search index. Only item types and IDs are saved for favorites. When browser storage is unavailable, stars last until the page reloads.

## Shared editor screenshots

### Comfortable Workspace

The dashboard is the presentation mode: larger cards, stronger hierarchy, and quick access to the core vault actions.

![Dashboard screenshot](docs/screenshots/dashboard.png)

### Password Vault

Passwords use branded logos, semantic actions, and clearer content hierarchy while still supporting denser collection views when the dataset grows.

![Password vault screenshot](docs/screenshots/passwords.png)

### Secure Notes

Notes follow the same system with larger reading surfaces, strong titles, and fast edit/delete actions.

![Secure notes screenshot](docs/screenshots/notes.png)

### Search At Scale

Search defaults to compact mode and renders 24 results at a time. The screenshot below shows the previous layout.

![Search screenshot](docs/screenshots/search.png)

## Getting Started

Use Node `20.19.0` and npm `10.8.x`.

Install the root dependencies:

```bash
npm install
```

Install the frontend dependencies:

```bash
cd frontend
npm install --legacy-peer-deps
cd ..
```

Add your backend environment variables in `.env`:

```bash
MONGO_URI=...
```

You can also use the legacy `DB_USER` and `DB_PASS` pair if needed.

## Available Scripts

In the project root, you can run:

### `npm run dev`

Starts the backend and frontend together.

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend: `http://localhost:5050`

### `npm run server`

Starts the backend with `nodemon`.

### `npm run client`

Starts the React frontend from the root workspace.

### `npm run verify`

Runs API controller tests against mock records, checks frontend behavior, and builds the frontend bundle.

### `npm run build:frontend`

Builds the frontend for production into `frontend/build`. The Heroku postbuild script serves the committed build, so include refreshed assets when shipping UI changes.

## Demo Data

Import the smaller curated dataset:

```bash
npm run data:import:demo
```

Import the larger stress dataset:

```bash
npm run data:import:stress
```

Import the default dataset:

```bash
npm run data:import
```

Clear seeded data:

```bash
npm run data:destroy
```

## Frontend Scripts

If you need to work in the frontend directly, these scripts are available in `frontend/package.json`:

### `npm start --prefix frontend`

Runs the frontend in development mode.

### `npm test --prefix frontend`

Launches the frontend test runner.

### `npm run build --prefix frontend`

Builds the frontend bundle.

## Stack

- React 18
- React Router 6
- TanStack Query
- Tailwind CSS
- Headless UI
- Express
- MongoDB with Mongoose
- Faker
- zxcvbn
