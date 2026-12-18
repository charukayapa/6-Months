# 6 Month

Everything can change in six months.

## Publish on GitHub Pages

The production site is ready in `docs/`. The repository root contains the Vite development entry point. Choose `/docs` when publishing.

1. In GitHub Desktop, select **6-Months** and **main**, then click **Push origin**.
2. Open [Settings → Pages](https://github.com/charukayapa/6-Months/settings/pages). Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select **main** and **/docs**, then click **Save**.
4. After deployment succeeds, open [6 Month](https://charukayapa.github.io/6-Months/). If you use a custom domain, use the URL shown in Pages settings.

Plan for visitors to see the default checklist and artwork. Your check-ins, personal edits and reward history remain in browser storage. Export a backup from the local app and restore it at the new address to move your progress. Keep the backup private.

For future changes, run `npm run build`, then `npm run check:pages`. Commit the source changes and refreshed `docs/` folder together and push to `main`. GitHub Pages picks up those changes automatically.

[GitHub's publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## On this PC

Open **6 Month.html** in Chrome or Edge. The artwork, code, fonts and music are included. Keep the file in the same location and use the same browser profile so the browser can find your saved progress.

Select **Start my journey** to enter your name, start date and optional goal. Checking a task before setup opens the same questions. The app uses your local day. A 4 AM wake-up and 10 PM bedtime are targets you record yourself. Tasks can be marked in any order, with no time gates. You can rename all ten tasks from Settings.

Tap the play button for music. Tap the equalizer for three original soundtracks, independent rain and music levels, and links to the two YouTube references. Playback begins with a tap. The YouTube links need an internet connection.

## Tracking

The calendar adds one color step per completed task, with ten steps from an empty day to a perfect day. Tap any day in your journey up through today to review or fix its checklist. Future days are locked. Use the arrows to change months. The Progress tab shows month totals, a six-month summary and per-task consistency.

Completion is the percentage of all possible tasks finished through today, rounded to the nearest whole percent. Untracked days since your chosen start date count as zero. A streak counts consecutive days with all ten tasks done. You have until local midnight to keep yesterday's streak.

Six calendar months can span parts of seven named months. A December 17 start runs through June 16. The last day is adjusted for short months.

## Rewards

Open **Rewards → Add** to choose a treat and its price. Star one to track on Today. The default prices are 30 coins for a coffee, 150 for movie night and 600 for a new book. You arrange your own treats. Redeeming a reward records it and spends virtual coins. No money changes hands.

Each checkmark adds 10 coins. Completing all ten on the same local day adds 50 more for a total of 150. If you miss one, you keep 90 and the chance to earn that day's bonus expires at midnight. The app honors existing checkmarks and perfect days from the previous version. Editing an earlier date updates the task coins but cannot earn a missed bonus.

Unchecking a task reverses its coins, including any perfect-day bonus. Checking it again restores the original amount once. If you've already spent those coins, future earnings cover the difference before you can spend them again. Open **Rewards → Coin history** to undo the latest accidental redemption.

## 3D tasks and City skies

On Today, select **3D view** or the cube beside the task count. Drag a model to rotate it. Use the arrows to switch tasks in any order. You can complete or undo a task directly from this viewer.

Use the cloud and moon button on the banner or **Rewards → City skies**. Choose an unlocked sky to apply it. The choice is saved on this device and included in exported backups. Earning coins unlocks skies automatically. Buying rewards keeps the total earned. Correcting a task can lower that total and temporarily lock a sky again.

| Sky | Total coins earned | Scene |
| --- | ---: | --- |
| Violet rain | 0 | Rainy station and passing train |
| Blue hour | 50 | Moonlit rooftop and city lights |
| Apricot dusk | 300 | Seaside tram and falling petals |
| Northern lights | 1,050 | Snowfall over an alpine cabin |
| Floating isles | 2,100 | 3D windmills and waterfalls |
| Saturn rising | 4,500 | 3D ringed planet and orbiting moon |
| Balloon valley | 9,000 | 3D balloons drifting over mountains |
| Moonlit harbor | 15,000 | 3D lighthouse, moving sailboat and water reflections |

The app bundles Three.js for offline use. Devices without WebGL 2 use canvas illustrations and prerendered scenery. Settings → Reduce motion pauses automatic animation.

## Backups and privacy

Your check-ins are saved in browser storage on this device. There is no account, cloud sync or analytics. Private browsing, clearing website data, or changing the app URL, file path, device or browser profile can leave you without access to that storage.

Use **Settings → Export backup** regularly and before switching devices. Treat that JSON file as private. **Restore backup** asks for confirmation before replacing the current journey. For iPhone, restore the file from inside the installed app.

## iPhone Home Screen

1. Publish on GitHub Pages using the steps above, or serve **dist/** on another HTTPS static host.
2. Open the hosted link in Safari on your iPhone. Tap Share → Add to Home Screen. Turn on Open as Web App if shown, then tap Add.
3. Open the Home Screen icon online once to cache the app. Use that icon for daily tracking. You can then reopen the app offline.

[Apple's iPhone guide](https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios)

## Development

Use Node.js 22 or newer. Run `npm ci`, then `npm run dev`. The source files are in src/ and public/. Run `npm run assets` to regenerate the illustrated skies and pixel moon icons. The original built-in image generation prompts are in scripts/art-prompt.txt and scripts/sky-prompt.txt. Run `npm run skies` with Chrome installed to render the four 3D sky previews from src/worlds.js.

- `npm test` checks dates, scoring, streaks and backup validation.
- `npm run build` produces the offline web app in `dist/`, updates the GitHub Pages copy in `docs/` and generates the standalone HTML.
- `npm run check:pages` tests the published folder locally at the exact project path in Chrome, including offline reloads.
- `npm run preview` serves the production app locally.
- `npm run check` runs the desktop browser tests with a temporary Chrome profile after building.
- `npm run rewards` checks reward balances, upgrades, redemptions and touch controls in Chrome and WebKit.
- `npm run test:three` checks the models, sky unlocks, offline scenes and reduced motion in Chrome after building.
- `npx playwright install webkit` and `npm run mobile` exercise the touch flow in WebKit using an iPhone viewport.
- `node scripts/preview.mjs` saves screenshots to test-results/.

To refresh the hosting archive after a build, run `Compress-Archive -Path dist/* -DestinationPath 6-Month-Web.zip -Force` in PowerShell.
