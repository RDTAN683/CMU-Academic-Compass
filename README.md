# CMU Academic Compass

[Open Academic Compass](https://rdtan683.github.io/CMU-Academic-Compass/) · [Mobile calculator screenshot](mobile.png)

A browser-based planner for Central Mindanao University students. No account, backend, external fonts or analytics. Estimates use historical policies. Ask the Office of the University Registrar to confirm current eligibility.

![Dashboard with a sample 1.7500 GWA](dashboard.png)

## First use

1. Explore the eight sample courses. Select **Settings → Start empty** for your own record. Set your degree, duration and remaining academic units.
2. Pick a year and term in **GWA Calculator**. Add courses, enter credits and choose actual or projected grades. Mark NSTP and CWTS explicitly. Open the calculation breakdown to audit exclusions. Undo is available for the last 40 changes in this session.
3. Use **Academic Records** for semester history and **Academic Analytics** for grade distribution, term trends and course sensitivity. Expand chart rows to inspect values.
4. Review **Latin Honors** and self-assess residency, conduct and special cases. **Scholarships** evaluates the selected prior semester separately.
5. In **Target GWA**, specify remaining units including unfinished courses. Use **What-If Simulator → From records** to snapshot your plan. Edit any term in this copy. Create another snapshot to compare plans.
6. See **CMU Academic Policies** for sources and limitations. In **Settings**, print a summary or export a JSON backup before clearing browser data. CSV replaces only courses. Use the exported header and UTF-8 format with semester 1, 2 or 3 (midyear).

## Privacy and installation

Grades stay in localStorage under the site's origin. They are unencrypted and accessible to other scripts on that origin or users of the same browser profile. Browser cleanup, private mode or storage eviction can erase them. There is no cloud sync. Keep backups private.

Visit over HTTPS once and wait for **Offline cache ready** in Settings. Use the browser's install option or Share → Add to Home Screen on supported devices. The app shell works offline. External references require internet access.

## Method

The engine accumulates grade × credits and divides by all included credits across the selected records. It stores intermediate weights as integer quarter-grade steps and hundredths of a unit. The sample gives 42 ÷ 24 = 1.7500. Threshold comparisons use the unrounded quotient. Gaps between historical bands trigger verification. The dashboard's actual average omits projected entries. The outlook includes them.

Numeric academic attempts including 4 and 5 count in the estimate. Only passing units count toward estimated completion. INC, pending, D and W have no numerical weight. Confirm course classifications and repeated credits manually. A failure can affect eligibility even if excluded from the average.

Future average = (target × total planned units − recorded points) ÷ remaining units. The best possible future average is 1.00. Forecasts assume continuous averages. Actual available grades are discrete. Course sensitivity is 0.25 × course units ÷ included units. The simulator's limit holds all other grades fixed.

## Policy evidence reviewed 17 December 2026

- [2017 Student Handbook, third-party copy](https://www.scribd.com/document/1051151625/The-Student-Handbook-2017) covers grading and INC on pp. 16–18, Academic Excellence Scholars items a.1–3 and graduation honors in §X on pp. 23–24.
- [Official 2015 CMU Annual Report, PDF p. 8](https://www.cmu.edu.ph/wp-content/uploads/2016/09/AR-2015-WEBSITE-ilovepdf-compressed.pdf#page=8) corroborates historical scholarship bands.
- [CMU INC announcement for first semester 2025–26](https://www.cmu.edu.ph/announcement-deadline-completion-of-inc-grades-1st-sem-ay-25-26/) illustrates term-specific deadlines.

Current thresholds, exact computation and rounding, PE, repeat replacement, scholarship load exceptions and treatment of irregular, shifting, transfer and special-grade records require confirmation. The app uses the same academic exclusions across views. Remaining credits are manual. The tracker supports ten years and three terms per year.

## Development and deployment

Serve the repository root with `python -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/ in a browser. No build step. Run `node --test test.mjs` with Node 22 or newer. For browser checks install Playwright locally with `npm install --no-save --package-lock=false playwright` and run `node browser.cjs` with Chrome installed. This refreshes sample screenshots and icons.

- **policy.mjs** contains historical bands, scale, sources and manual conditions.
- **math.mjs**, **eligibility.mjs**, **simulation.mjs** implement calculation and review.
- **storage.mjs** validates backups and parses CSV. **charts.mjs**, **app.mjs**, **index.html** and **style.css** render the interface.
- **sw.js** and **manifest.webmanifest** provide offline installation. Increment the worker cache version whenever changing cached files.

For [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site), push to main, open Settings → Pages, choose Deploy from a branch, select main and / (root), then Save. Check the Pages workflow and open the published URL. Close existing tabs and reopen after a worker update.
