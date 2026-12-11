# Changelog

## Types of Changes and How to Note Them

* Added - For any new features that have been added since the last version was released
* Changed - To note any changes to the software's existing functionality
* Deprecated - To note any features that were once stable but are no longer and have thus been removed
* Fixed - Any bugs or errors that have been fixed should be so noted
* Removed - This notes any features that have been deleted and removed from the software
* Security - This acts as an invitation to users who want to upgrade and avoid any software vulnerabilities

## Unreleased

* Changed - `ScriptHostComponent` connects to the host with `connectBridge` from `feldspar-bridge`; it no longer calls `LiveBridge.create` or uses `FakeBridge`. `connectBridge` announces the app (`app-loaded`) and reports its height, so the component no longer does. Logs go to the host as `CommandSystemLog` through `HostBridge.send`, and the app still sends `initialized` once Pyodide has loaded. Inside an iframe the app waits up to 10 s for the host's `live-init` and shows a translated error if it does not come; outside an iframe (the dev server) it uses `FakeHostBridge`, which posts donations to `/data-submission` as `FakeBridge` did. `LiveBridge` and `FakeBridge` stay exported. Migration: remove the `standalone` prop of `ScriptHostComponent`; it no longer exists.
* Fixed - Table-cell previews decide on "Read full text" without lifting their clamp inside a ResizeObserver callback. With always-visible scrollbars (for example on Windows) that briefly showed a scrollbar in the host's iframe and made browsers report "ResizeObserver loop completed with undelivered notifications", for example on each page change of a long consent table. The same cells still get "Read full text". The window-error log source no longer forwards that harmless notification; every other window error is still forwarded as `error`. The host and the `resize` message are unchanged.
* Added - `feldspar-bridge` 0.3.0: `participantTask` on `HostBridge`, `LiveHostBridge` and `FakeHostBridge`, read by `connectBridge` from `participant_task` in the host's `live-init` (an opaque string, the same for one participant in one task). It is `undefined` when the host leaves it out or sends an empty string or a non-string. A Tool that keys saved state with it should not resume without it. `LiveBridge.create` is unchanged.
* Added - `packages/feldspar-bridge`: the bridge (system commands Donate/Event/Exit/Log, `LiveBridge`, `FakeBridge`) as a separate package without React or UI dependencies, ready to publish to npm. `@eyra/feldspar` now depends on it and still exports `Bridge`, `FakeBridge`, `LiveBridge`, `LogEntry` and `LogLevel`; behaviour is unchanged.
* Fixed - Forward fatal worker errors to monitoring, then emit a single `CommandSystemExit` with code `1` and terminate the worker. Ignore late worker events and pending responses after termination; ordinary error-level script logs remain non-terminal. Localize the safe exit explanation in all seven supported languages, with a possible-data-size hint only for recognized memory failures. Keep diagnostics in monitoring and recovery with the host.
* Fixed - Transfer serialized command strings and string response payloads as owned UTF-8 buffers instead of expanding Python strings and copying full original commands across the worker boundary. Release Python command proxies after transfer and avoid logging full render/donation data. Deploy the Python wheel, worker and framework together; public script dictionaries and host donation JSON are unchanged.
* Changed - Allow `data_frame_max_size=None` for explicitly unlimited consent tables and remove the hidden JavaScript 50,000-row cutoff. Existing Python numeric limits and the 10,000-row default remain; scripts are responsible for choosing suitable data and upload limits.
* Added - An opt-in synthetic ZIP generator and process-memory benchmark for the unchanged demo's actual JSON-summary upload, review, delete/undo and donation flow.
* Fixed - Hide framework numbering for a single consent table; number multiple tables in display order without changing script-authored titles or donated data.
* Fixed - Bound long consent-table and mobile-card text to three-line previews with an explicit full-text reader only when lines are hidden, preserving complete search and donation values.
* Changed - Left-align desktop table search when pagination is not needed, without showing a redundant single-page indicator.
* Changed - Show translated field names in full-text dialog headings using Title6, with a baseline-aligned Caption label in grey2 that wraps on narrow screens; empty labels retain the "Full text" fallback.
* Added - Optional `column_widths` on `PropsUIPromptConsentFormTable`: relative desktop column widths per column name (unlisted columns default to 1; non-positive values are rejected). Mobile cards are unchanged.
* Changed - Consent-table `headers` are display-only: desktop headers, mobile card labels and full-text dialogs show the label, while donated rows keep the data frame's column names in every locale. Migration: scripts that relied on `headers` to rename donated keys must rename the data frame columns instead.
* Fixed - Long-text previews collapse line breaks and blank lines into spaces so they fill three lines of content; the full-text dialog, search and donated values keep the original line breaks.
* Changed - The full-text dialog uses a darker `shadow-dialog` drop shadow instead of a dimmed backdrop, so it stands out from the table without showing a gray block when Feldspar is embedded in a host modal such as Next.
* Fixed - Consent-table descriptions are shown under the table title again (lost in release 4). `PropsUIPromptConsentFormTable.description` is now optional: omit it (passing `data_frame=` by keyword) or pass `None` to show no description; existing positional calls keep working. Scripts that pass a description should check its text, since participants will now see it. Donated data is unchanged.
* Fixed - Pin CI to pnpm 12.5.1 to avoid the E2E shutdown regression introduced in pnpm 12.6, and print per-test progress in CI logs.

## \#8 2026-07-03

* Added SafeData for crash-resistant JSON access in donation scripts
* Added locale routing from JavaScript to Python via `port.start(context)` so Python can localize DataFrame content the React i18n layer can't reach
* Added `python -m port` CLI extraction runner for local script development
* Added `workerLog` forwarding and `FlushLogs` sentinel so long-running Python extractions stream log progress to the client in real time
* Changed `PropsUIPromptConfirm.cancel` to be optional; removed the default cancel affordance from demo confirm prompts
* Changed demo `script.py`: refactored into step functions using `yield from` for clearer control flow
* Changed dependency stack: Vite 8, TypeScript 6, Node.js 24.18, Python 3.14.6, Tailwind 4.3, Playwright 1.61, plus a large batch of Renovate/Dependabot bumps
* Fixed `sys.modules` pollution in `test_script_wrapper`
* Fixed release workflow to pin the release tag to the workflow commit

## \#7 2026-03-05

* Added status text during data submission to inform users to keep the window open
* Added CommandSystemLog for forwarding logs from JavaScript and Python to the hosting application
* Changed Tailwind CSS to v4
* Changed CI workflows: added dependency update testing, feature branch releases
* Removed unused _build_release.yml workflow

## \#6 2026-02-25

* Added maximum data frame sizes to both the API and UI
* Added GitHub Actions release workflow with automated testing
* Added unit tests for dataframe truncation (Python and JavaScript)
* Added Lithuanian (LT) and Romanian (RO) translations
* Added Git LFS for test fixtures
* Fixed case-insensitive search in consent table
* Removed redundant Playwright workflow (consolidated into release workflow)

## \#5 2025-09-10

* Switched to pnpm for package management
* Switched to Vite for the frontend build system
* Added Spanish language
* Changed: split script.py into a default basic version in script.py and an advanced version script_custom_ui.py
* Added renovate

## \#4 2025-05-02

* Fixed - Explicit loaded event is sent to ensure proper initialization (channel setup)
* Changed: Feldspar is now split into React component and app
* Changed: Allow multiple block-types to interleave on a submission page
* Added: end to end tests using Playwright

## \#3 2025-04-08

* Changed: layout to support mobile screens (enables mobile friendly data donation)
* Added: support for mobile variant of a table using cards (used for data donation consent screen)

## \#2 2024-06-13

* Added: Support for progress prompt
* Added: German translations
* Added: Support for assets available in Python

## \#1 2024-03-15

Initial version
