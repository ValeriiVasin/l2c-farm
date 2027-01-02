# Unified farm and experience calculator

The previous app duplicated measured experience and elapsed time across two routes,
used a large deprecated AWS UI bundle, and hid results until enough data was entered.
The goal is a single responsive static workspace with a measured farm session, XP
forecast based on that same session, and existing pinned results that can be reapplied.
The app uses one main page. The old `/exp` and `/monthly` entrypoints redirect to
`/`, preserving query parameters and fragments. The header has a home link and
theme control; the calculator and saved sessions occupy the same workspace.

Use React 19, Vite 7, Tailwind 4, local shadcn-style primitives, Lucide, and native
browser storage. Retain the existing `pinnedResults` localStorage key and record
shape, and unit calculation behavior. Store current calculator inputs in the URL
and use history replacement while typing. The forecast includes its approximate
arrival date in the browser's time zone. Farm input and leveling forecasts share a
single compact panel with independently collapsible sections whose state is stored in the browser. Leveling works independently of a measured session and displays the time forecast
when a session pace is available. The leveling section is first on mobile. Amounts
accept game shorthand and level controls step to the adjacent whole level while
supporting fractional input. Bare duration numbers are minutes; the shortcuts
add 10 minutes, 20 minutes or one hour. History appears as a table on desktop
and compact cards on mobile, with an explicit Apply action and save feedback.
The light theme uses cool neutral surfaces and the dark theme takes inspiration
from Dracula, with shared typography, accessible color contrast and a transparent
gold growth-chart logo. Main browser scenarios run in Playwright, including
collapsed sections and saved sessions.

Game data: the L2 Ops knowledge index points to
https://l2central.info/classic/mechanics/exp/. The official Legacy table was opened
in the browser on 2027-01-02 and all 100 cumulative experience thresholds were
compared with the application. The maximum level is 100; the four high-level
thresholds from the secondary table were reverted to match L2Central exactly.
