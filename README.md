# Contact Sheet

[Live application](https://contact-sheet-nazerke.vercel.app/)

Contact Sheet is a photography selection studio. The user browses 100 images across four fictional editorial shoots, picks a set, checks a client's brief, and creates a frozen delivery gallery. The demo loads 12 picks with sufficient portraits and no wide shots so the brief visibly remains incomplete until one photo is replaced.

## Start locally

Use Node.js 22.12 or newer.

```powershell
npm.cmd install
npm.cmd run dev
```

Guests can select photos, edit requirements, save or delete local selections, create private deliveries and view the dashboard without an account. The catalog contains generated demo photos. This version does not import personal photo files.

### Firebase

Enable Email/Password in a separate Firebase project and create a Firestore database. Copy `.env.example` to `.env.local` and set the Firebase Web App values:

| Variable | Purpose |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Project ID for Auth and Firestore |
| `VITE_FIREBASE_APP_ID` | Web App identifier |
| `VITE_USE_FIREBASE_EMULATORS` | Enables local Auth and Firestore emulators in dev only |

Deploy the Email/Password provider and `firestore.rules` with `npx firebase-tools deploy --only auth,firestore:rules --project YOUR_PROJECT_ID`. The production Firebase project enforces a minimum of eight characters, one number and one special character. Set the same password policy if you deploy to a different project. The signup form also checks password confirmation. For local account testing, run `npx firebase-tools emulators:start --only auth,firestore --project demo-contact-sheet` with the emulator flag enabled.

## API and data

| Resource | Methods and shape |
|---|---|
| `/api/photos` | GET list. Accepts `q,shoot,orientation,shot,lighting,tone,sort,page,size`. Sort is filename (`name`) or capture date (`recent`), otherwise original shoot order. Page size is 9, 12 or 24. Returns `items,total,page,pages,size,facets`. |
| `/api/photos?id=1` | GET one photo. Returns `id,filename,title,shoot,shot,orientation,lighting,tone,location,date,image`, or 404 for an invalid ID. This is fetched independently of the list. |
| `users/{uid}/projects/{id}` | Firestore read, create, update and delete. Stores title, exact target, portrait and wide-shot minimums, picked IDs and last-update timestamp. |
| `users/{uid}/deliveries/{id}` | Firestore delivery snapshot. Completing a brief saves the selection and a version of the delivery as one batch. A saved delivery remains unchanged when the original selection changes. |
| `galleries/{id}` | Optional public, unlisted delivery. Contains the title and selected demo photo IDs, plus internal ownership and creation fields. Anyone with its full URL can open it. Only its owner can disable the link. |

The backend list endpoint searches and filters before ordering and pagination. The same handler runs on Vercel and through Vite's dev and preview middleware. React Router keeps the query in the URL. Search debounces for 300 ms. The request service deduplicates identical in-flight calls and caches recent results, while the fetch hook ignores superseded responses and has retry and error states.

## Structure and PWA

- `domain/` contains the catalog metadata and pure delivery validation. `api/` adapts these functions to HTTP.
- `src/context` holds the current selection and reactive Firebase session. `src/hooks` contains debounce, fetching, online status and `useDeliveryBrief`, which handles saving and creating a delivery. Private data access and guest storage live in services.
- React Router provides a landing page at `/`, a searchable studio at `/photos`, dynamic details at `/photos/:id`, gallery routes, a protected profile, lazy-loaded pages and a 404.
- The dashboard calculates saved selections, complete briefs, deliveries and photos delivered. It provides framing and shoot breakdowns and filters them by shoot.
- Workbox precaches the app shell and the four shoot covers. Public API responses and studio pages use network-first, while other loaded thumbnails use cache-first. The cached shell can reopen the studio or a detail even if it was originally opened through an in-app link. Firestore data stays outside the service worker cache. Other offline navigations get `offline.html`.
- For deployment, import this repository into Vercel with the repository root as Root Directory and provide all four Firebase production variables. Deploy Firestore rules, check Email/Password authentication, and test the production PWA in a regular browser window.

## Demo sequence

Open the studio and select **Try demo picks**. Notice **12/12** with **Wide shots 0/1**. Remove a selected detail, filter **Framing → Wide**, add one wide photo, and choose **Create delivery**. Check that the gallery opens and the dashboard counts it. For an account, sign in first if you want the same process to publish an unlisted link.

Run `npm.cmd run build` and `npm.cmd run preview` to test the production service worker locally. Visit the studio and at least one detail page before emulating Offline.

## What to show during the defense

1. Filter the archive by framing or shoot. Refresh the page to demonstrate the URL filters. Open a frame to show the separate detail request.
2. Try the 12-frame demo, replace a detail with a wide shot and create the delivery. Edit the original project and reopen the delivery to show that it retains its saved selection.
3. Sign in, open the protected Profile page and show the project and delivery history. Use the Dashboard to filter saved results by shoot.
4. On the deployed app, open DevTools → Application to inspect the service worker and manifest. Visit a photo online, switch the tab to Offline, and reload that same route to demonstrate the cache. Navigate to an unknown path while offline to show `offline.html`.

In code, start with `domain/brief.js` for the checklist, `src/services/workspace.js` for saving, and `api/photos.js` for the catalog endpoint.

## Demo photography

`public/photos/` contains 100 crops from four original fictional 5×5 editorial photo sheets made with the built-in ImageGen tool. Prompt themes: After Hours, a cobalt-and-black fashion editorial in concrete and subway spaces; First Light, an outdoor coastal editorial at dawn; Studio Objects, unbranded yellow and lilac design objects in a studio; Blue Hour, a wet-city evening lifestyle campaign. Each prompt uses a uniform, borderless 5-column by 5-row arrangement with distinct perspectives and no typography or branding.
