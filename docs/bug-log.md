# Bug log

Real defects that we found while building and testing El Dorado. The test report (D-3) uses this list.

- **Severity:** Critical = a core feature fails or data is at risk. Major = an important feature fails. Minor = display or wording.
- **Status:** New, Fixed (code changed), Verified (the test that found it passes, and the related tests were run again).

| ID | Found | Title | Severity | Status |
| --- | --- | --- | --- | --- |
| BUG-001 | Day 1 | The backend cannot log in to MySQL 8.4 | Critical | Verified |
| BUG-002 | Day 1 | A search for `%` or `_` finds every item | Major | Verified |
| BUG-003 | Day 2 | Swagger loses endpoints that share one address | Minor | Verified |
| BUG-004 | Day 2 | The list of installed packages contains a known weak version | Major | Verified |
| BUG-005 | Day 2 | Admin filters show "Select" instead of the chosen "Every status" | Minor | Verified |
| BUG-006 | Day 2 | The column "Open reports" is hidden behind the buttons | Minor | Verified |
| BUG-007 | Day 2 | A form error stays visible after the field is corrected | Minor | Verified |

## Details

### BUG-001 The backend cannot log in to MySQL 8.4

- **Steps:** Install MySQL 8.4, fill in `backend/.env`, run `npm run db:setup`.
- **Expected:** The database is created.
- **Actual:** The connection is refused. MySQL 8.4 sends a public key at login, and the driver does not accept it by default.
- **Fix:** `allowPublicKeyRetrieval` is on, but only for a database on the same computer (`config/env.js`).

### BUG-002 A search for `%` or `_` finds every item

- **Steps:** Open the browse page and search for `%`.
- **Expected:** No result, because no item contains this character.
- **Actual:** All items are shown. The characters have a special meaning in SQL LIKE.
- **Fix:** `utils/likePattern.js` escapes them.
- **Test:** `item.test.js`, "treats special characters as normal text"; `unit/textRules.test.js`, "likePattern".

### BUG-003 Swagger loses endpoints that share one address

- **Steps:** Describe `GET /users/me` in one .docs.js file and `PUT /users/me` in another one. Open `/api/docs`.
- **Expected:** Both methods are listed.
- **Actual:** Only the method of the last file is listed.
- **Fix:** `docs/index.js` merges the methods of each address.

### BUG-004 The list of installed packages contains a known weak version

- **Steps:** Run `npm audit --omit=dev` in the folder `backend`.
- **Expected:** `found 0 vulnerabilities`.
- **Actual:** A moderate warning for `uuid`, a package that Sequelize uses (GHSA-w5hq-g745-h8pq).
- **Fix:** `overrides` in `package.json` installs `uuid` 11.1.1. The suggested command `npm audit fix --force` would have installed a very old Sequelize.

### BUG-005 Admin filters show "Select" instead of the chosen "Every status"

- **Steps:** Log in as admin and open Items.
- **Expected:** The filter shows "Every status".
- **Actual:** The filter looks empty, because Element Plus treats an empty text as "nothing chosen".
- **Fix:** The filters tell Element Plus that only `null` means "nothing".

### BUG-006 The column "Open reports" is hidden behind the buttons

- **Steps:** Open the admin page Items at a width of 1280 px.
- **Expected:** All columns can be read.
- **Actual:** The fixed column with the buttons covers the number of open reports.
- **Fix:** The number of reports is now part of the status column.

### BUG-007 A form error stays visible after the field is corrected

- **Steps:** Send a report with the description "short". Then write a longer text.
- **Expected:** The red message disappears.
- **Actual:** It stays until the form is sent again.
- **Fix:** `utils/useForm.js` removes the error of a field as soon as its value changes.
