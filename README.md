# COMP229 Assignment 4 – Portfolio

## 1. Local setup (Windows / VS Code)
Use Node.js 22.12+ (Node 22 LTS recommended). Open the MyPortfolio folder containing server.js, package.json and client. Before replacing your previous files, keep a backup and preserve your existing Git repository (.git). This ZIP excludes credentials and node_modules. If you previously shared a ZIP containing .env, rotate the database password and JWT secret, and keep the new .env private. Review your portfolio contact details and resume before publishing publicly.

```powershell
npm ci
npm ci --prefix client
npm install --save-dev cypress
Copy-Item .env.example .env
```
If you already have a private .env, keep it instead of copying over it. Fill MONGODB_URI with your Atlas connection string (database Portfolio), JWT_SECRET with a unique random secret of at least 32 characters, ADMIN_EMAIL and ADMIN_PASSWORD with your own credentials. Allow your current IP in Atlas Network Access and use a database user with read/write access to Portfolio. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Do not share screenshots of credentials. Use a test database for any destructive tests.

```powershell
npm run seed
npm run dev
```
Open http://localhost:5173 (if Vite uses another port, stop the conflicting process or update Cypress baseUrl). Verify http://localhost:3000/health reports connected. Sign in as admin to check CRUD and use a regular user to verify restrictions. Seed preserves nonempty education and project collections and creates the admin if absent. If an admin already exists, its password is not overwritten by seed.

## 2. Unit testing
In a second terminal from MyPortfolio:
```powershell
npm test
```
Four tests exercise the Contact page's payload function (mapping, trimming, immutability, empty optional values). Capture terminal output showing the pass/fail count. The prepared package's four tests passed in the preparation environment; repeat locally.

## 3. E2E and Cypress Studio AI recording
Keep `npm run dev` running. In a second terminal:
```powershell
npm run cy:open
```
Choose E2E Testing, a browser, and portfolio.cy.js. Run the existing tests. They check six public pages, database-backed projects/education, contact restrictions, invalid signin and unauthorized writes. Take a screenshot of the test runner. For the professor's AI recording requirement, open Cypress Studio / Studio AI, connect Cypress Cloud if requested, create or edit a separate test, record actions (visit /, click About Me, click Projects, add assertions), save the generated code and capture the Studio interface. Use a screen recorder if the professor wants a recording of the Studio AI authoring process itself. Never record real passwords or contact records. Run:
```powershell
npm run cy:run
```
Collect `cypress/videos/*.mp4`, `cypress/screenshots/`, the generated spec, and the run summary. Video recording is enabled. Run after saving Studio's generated spec. Cypress is installed on your computer by the explicit install command above (the supplied lockfile does not include it yet). Commit the updated package.json and lockfile together.

## 4. Performance optimization
The eight original JPG files were optimized from 808,435 to 315,980 bytes (60.92% smaller); filenames are preserved so existing Atlas records still work. See image-optimization.csv. Added lazy loading on project/service images, async decoding, Express compression, and immutable caching for hashed build assets. HTML is revalidated for updates.
For before/after evidence, run the original Assignment 3 build separately, then this version, using the same browser, page, production build and Lighthouse settings. For each version: `npm run build` (original: `npm --prefix client run build`), then `npm start` for the updated version; original Express does not serve the client so use `npm --prefix client run preview` for its baseline, with API proxy configured or run the Vite dev server in both versions for an equivalent comparison. Prefer the same hosting configuration for both when feasible. In Chrome DevTools > Lighthouse, measure performance and take screenshots (also compare About/Projects image transfers with cache disabled in Network). Do not claim unmeasured score improvements. The final release's production URL is http://localhost:3000 after build and start; stop the dev backend first.

## 5. GitHub and Render deployment
If the existing Assignment 3 repository is already cloned, copy the updated files into that working folder (do not replace .git), including hidden .github, .gitignore and .env.example. Keep your private .env. Verify `git remote -v`, `git status`, and `git ls-files .env` (should be empty; if tracked, `git rm --cached .env`, rotate exposed credentials). Then:
```powershell
git add .
git commit -m "Prepare Assignment 4 portfolio release"
git push origin main
```
If you need a new repository, create an empty GitHub repository, then use `git init -b main`, `git add .`, `git commit -m "Prepare Assignment 4 portfolio release"`, `git remote add origin YOUR_REPOSITORY_URL`, `git push -u origin main`. Ensure package.json is at the repository root (or set Render Root Directory to the folder containing it).

In Render (https://dashboard.render.com/), create New > Web Service, connect your repository, select main, Node runtime. Set:
- Build Command: `npm ci --omit=dev && npm ci --prefix client --include=dev && npm run build`
- Start Command: `npm run start:cloud`
- Environment variables: `NODE_VERSION=22.16.0`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Do not commit these values. Render supplies PORT automatically.
- Health Check Path: `/health`
- Auto-Deploy: enable (After CI Checks Pass if available).
In Atlas allow the Render service's outbound IP ranges in Network Access (see service Connect/Outbound details; avoid broad public access where possible). The start command seeds empty data and then starts the backend. The same service serves the frontend and backend, so the app's relative API URLs work without cross-origin configuration. Verify the public URL, /health, public pages, signup/signin and admin operations with temporary records. Delete temporary records afterwards. Save evidence without credentials.

## 6. CI/CD demonstration
The .github/workflows/ci.yml workflow runs unit tests and the production build on PRs to main and pushes to main. Take a screenshot of the original deployed home page BEFORE changing the content. Then:
```powershell
git switch main
git pull origin main
git switch -c feature/portfolio-update
```
In client/src/App.jsx, locate `<p className="hero-text">{portfolio.mission}</p>` in HomePage. Immediately underneath add:
```jsx
<p>I am continuously improving my skills in software development and artificial intelligence.</p>
```
Save, then:
```powershell
git add client/src/App.jsx
git commit -m "Add portfolio learning update"
git push -u origin feature/portfolio-update
```
On GitHub open a pull request into main. Wait for the CI checks to pass, merge, then verify Render automatically deploys the merged commit. Refresh the same deployed URL and screenshot the updated paragraph, GitHub PR/checks and Render deploy log. Record the live URL and repo URL in the Word report.

## Submission
Word report with actual screenshots, deployed link, GitHub repo link, Cypress generated code and recording. The unit tests were executed, but npm dependencies could not be installed offline here; build, E2E, live database and deployment must be verified on your computer/account. Do not submit the report with empty evidence fields.

## Adding WishFood to an existing database

Run `node server/add-wishfood.js` from MyPortfolio with your existing private `.env`. This inserts WishFood only if it is absent, and does not modify or delete other project records. For a fresh database, `npm run seed` also includes WishFood. Existing WishFood details can be updated using Admin Dashboard. Add your own screenshot as `client/public/project-wishfood.jpg`; until then the card uses a text placeholder. The example description is intentionally generic because the WishFood source and screenshot were not provided. Untitled project records are hidden from the public page but remain in MongoDB and the admin dashboard.
