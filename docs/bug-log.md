# Bug log

Real defects that we found while building and testing El Dorado. The test report (D-3) uses this list. The first 20 defects were known before the presentation, the last four were found during the final merge.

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
| BUG-008 | Day 2 | An open trade is completed 8 hours too early | Critical | Verified |
| BUG-009 | Day 2 | The form "Sell an item" does not mention missing photos | Minor | Verified |
| BUG-010 | Day 2 | On a phone, the bell stands in the middle of the header | Minor | Verified |
| BUG-011 | Day 2 | Placeholder text is too pale to read easily | Minor | Verified |
| BUG-012 | Day 2 | On Windows, a locked picture causes an error although the new picture is saved | Major | Verified |
| BUG-013 | Day 3 | `npm run db:setup` stops with "Duplicate entry" | Major | Verified |
| BUG-014 | Day 3 | Every second part of the folded map stays closed | Minor | Verified |
| BUG-015 | Day 3 | Drawings on "How it works" are cut off | Minor | Verified |
| BUG-016 | Day 3 | The dashboard stays empty after "Try again" | Major | Verified |
| BUG-017 | Day 3 | The live connection does not come back after a refused login | Major | Verified |
| BUG-018 | Day 3 | A stopped first setup leaves a database without data | Major | Verified |
| BUG-019 | Day 3 | After an update, a click in an open tab does nothing | Major | Verified |
| BUG-020 | Day 3 | A seller with an open order can become an admin | Major | Verified |
| BUG-021 | Final merge | Reviews and price guide are missing on the pages | Major | Verified |
| BUG-022 | Final merge | The website cannot be built: one chat file is missing | Critical | Verified |
| BUG-023 | Final merge | After a reload, the header shows "Log in" for a moment | Minor | Verified |
| BUG-024 | Final merge | A picture test fails on Windows because of rounded file times | Minor | Verified |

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

### BUG-008 An open trade is completed 8 hours too early

- **Steps:** Run the server on a computer in China. Hand over an item. Wait 64 hours without a confirmation.
- **Expected:** The system completes the trade after 72 hours.
- **Actual:** The system completes it after 64 hours, so the buyer has less time to report a problem. Sequelize wrote the time limit in local time (UTC+8), but the database uses UTC.
- **Fix:** MySQL calculates the limit itself: `UTC_TIMESTAMP() - INTERVAL 72 HOUR`.
- **Test:** `order.test.js`, "completes a trade when the buyer is silent for 72 hours". It checks 71 and 73 hours.

### BUG-009 The form "Sell an item" does not mention missing photos

- **Steps:** Open "Sell an item" and press "Publish item" without filling in anything.
- **Expected:** Every missing field is marked, also the photos.
- **Actual:** Only the text fields are marked. The seller learns about the missing photo at the second try.
- **Fix:** The page adds the note about photos together with the errors of the server, and jumps to the first error.

### BUG-010 On a phone, the bell stands in the middle of the header

- **Steps:** Log in at a width of 375 px.
- **Expected:** The bell is next to the menu button.
- **Actual:** It stands between the logo and the menu button.
- **Fix:** Only one element of the header takes the free space now.

### BUG-011 Placeholder text is too pale to read easily

- **Steps:** Check the browse page with the accessibility tool axe.
- **Expected:** A contrast of at least 4.5:1 (WCAG 2.1, level AA).
- **Actual:** The text "Any condition" has a contrast of 4.14:1.
- **Fix:** A darker colour in `styles/element.css`. The contrast is 5.5:1 now.

### BUG-012 On Windows, a locked picture causes an error although the new picture is saved

- **Found:** `npm test` on the Windows computer of Abdelouahed: 116 passed, 2 failed. On Linux all 118 tests passed.
- **Steps:** Upload a profile picture. Open the saved file in another program, so that Windows locks it. Upload a new picture.
- **Expected:** The new picture is shown, and the old file is deleted now or later.
- **Actual:** The new picture is saved, but the user gets an error: `EBUSY: resource busy or locked`. Windows does not delete a file that is open. In our tests, the picture library Sharp kept the file open.
- **Fix:** `utils/removeFile.js` tries three times. If the file is still locked, the user gets no error, and the job "unused pictures" deletes the file later. The test now gives Sharp the content instead of the file name, so the file is closed.
- **Test:** `profile.test.js`, "cleans up files that nobody uses, but keeps the others". It imitates a locked file.

### BUG-013 `npm run db:setup` stops with "Duplicate entry"

- **Steps:** Add the new demo history and run `npm run db:setup`.
- **Expected:** The database is ready.
- **Actual:** `Duplicate entry 'demo/calculus-book.svg' for key 'item_images.uq_item_images_path'`. Two items used the same picture file, and our own rule in the database refused it.
- **Fix:** Every sold demo item has its own drawing in `uploads/demo/sold`. The rule stays, because it protects a picture from being deleted with another item.

### BUG-014 Every second part of the folded map stays closed

- **Steps:** Open the home page and scroll to the categories.
- **Expected:** All eight parts of the map unfold.
- **Actual:** Four parts stay folded, so their categories cannot be read.
- **Cause:** `.map li:nth-child(even)` is more specific than `.map--open li`, so the closed position won.
- **Fix:** The closed position now only applies to `.map:not(.map--open)`.

### BUG-015 Drawings on "How it works" are cut off

- **Steps:** Open "How it works" and scroll down.
- **Expected:** The book and the bike stand in the middle of their coloured area.
- **Actual:** Only the upper part of each drawing is visible.
- **Fix:** The grid row of the area has a fixed height of 100 %, so the drawing takes 82 % of the area and not of itself.

### BUG-016 The dashboard stays empty after "Try again"

- **Found:** Code review.
- **Steps:** Let the first request of the dashboard fail (error 500). Press "Try again".
- **Expected:** The dashboard loads.
- **Actual:** The page tries to show numbers that do not exist yet, and the script stops with an error.
- **Fix:** The page shows "loading" as long as it has no numbers. The order page had the same weakness and got the same fix.

### BUG-017 The live connection does not come back after a refused login

- **Found:** Code review.
- **Steps:** The database restarts at the moment when a browser connects.
- **Expected:** The browser tries again until it works.
- **Actual:** Socket.IO stops trying when the server refuses a connection. Until the next reload, the bell only updates every 20 seconds.
- **Fix:** `stores/live.js` checks the session and connects again, after 1.5, 3, 6 seconds and so on, at most every 30 seconds.
- **Test:** `frontend/tests/unit/live.test.js`

### BUG-018 A stopped first setup leaves a database without data

- **Found:** Code review.
- **Steps:** Start the Docker version for the first time and stop it while the demo data is loading. Start it again.
- **Expected:** The setup begins again.
- **Actual:** The script saw tables, thought that everything was ready, and started a website without data.
- **Fix:** All data is saved in one transaction, and the script looks for users, not for tables.

### BUG-019 After an update, a click in an open tab does nothing

- **Found:** Check of the public website after the second deployment. The log of the server showed two requests with 404.
- **Steps:** Open the website. Put a new version online. Click "Browse" in the open tab.
- **Expected:** The page opens.
- **Actual:** Nothing happens. The new version has new file names, and the open tab asks for the old ones.
- **Fix:** `router/newVersion.js` sees that a file is missing and opens the page again from the server, at most once in 20 seconds. Without a connection it shows a message.
- **Test:** `frontend/tests/unit/newVersion.test.js`, and by hand with two versions of the website.

### BUG-020 A seller with an open order can become an admin

- **Found:** Check of the requirement FR-ADM-02 against the finished code.
- **Steps:** As an admin, send `PUT /api/admin/users/6` with `{ "role": "admin" }`. User 6 has an open order.
- **Expected:** The server refuses the change. Admins decide disputes, so they must not be part of a trade.
- **Actual:** The server accepted it. The new admin could decide the own dispute, and the old login kept working.
- **Fix:** `adminUser.service.js` gives the role only to an approved account without open orders and items on sale. A new role ends the old login.
- **Test:** `backend/tests/adminUser.test.js`, group "editing"

### BUG-021 Reviews and price guide are missing on the pages

- **Found:** Check of the branch `yahya/day-3` before the merge. All tests passed, but the pages looked the same as before.
- **Steps:** Open a complete trade, a public profile and an item page.
- **Expected:** The trade shows the review form, the profile shows the reviews, and the item page shows the price guide.
- **Actual:** Nothing of this is visible, and there is no error message. The file `slots.js` was in the folder `modules/` and not in `modules/reviews/`, so the program did not find it.
- **Fix:** The file is in the correct folder. Before the merge, all 25 pages were opened and compared.

### BUG-022 The website cannot be built: one chat file is missing

- **Found:** `npm run build` on the branch `abdelouahed/day-3` before the merge.
- **Steps:** Clone the branch into an empty folder and run `npm run build`.
- **Expected:** The website is built.
- **Actual:** The build stops, because `ChatWindow.vue` is imported but not in the repository. The file was only on one computer and never in a commit.
- **Fix:** The file is in the repository. `git status` before each push shows files that are forgotten.

### BUG-023 After a reload, the header shows "Log in" for a moment

- **Found:** Check of the public website after the final merge.
- **Steps:** Log in and reload any page.
- **Expected:** The header shows the own name.
- **Actual:** For a moment it shows "Log in" and "Create account", because the page does not know the account yet.
- **Fix:** `layout/AppHeader.vue` shows neither until the first page is ready.

### BUG-024 A picture test fails on Windows because of rounded file times

- **Found:** `npm test` on the Windows computer of Yahya: 331 passed, 1 failed.
- **Steps:** Run `profile.test.js` on a disk that saves the time of a file with less precision.
- **Expected:** The clean-up job deletes the unused picture.
- **Actual:** The file seems to be a little newer than it is, so the test sees it as too new. The program itself is correct.
- **Fix:** The test accepts a difference of one minute.
- **Test:** `profile.test.js`, "cleans up files that nobody uses, but keeps the others".
