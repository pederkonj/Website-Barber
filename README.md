# Stillwell Barber Co. starter

A static, single-page barber site built with HTML, CSS and plain JavaScript. The shop, address, schedule, services and prices are fictional examples. The photos and service illustrations are AI-generated.

**The appointment form is a prototype.** Use made-up details only. Previewing a request displays it in the open dialog. The site does not send or store requests, reserve time, email anyone or check a live calendar. Closing the dialog clears its fields and preview. A backend and frontend integration are required to accept requests.

## Open locally

1. Open [index.html](index.html) in a current browser with JavaScript enabled. No build, account, server or internet connection is needed.
2. Choose a service or **Book appointment**. Pick an open date and time, then try `Sample Guest` and `guest@example.com`.
3. Choose **Preview request**, then **Edit details** or **Done**. Escape also closes the dialog.

Keep the HTML, CSS, both JavaScript files and `assets/` together. The site loads local fonts and images.

## Customize the starter

Edit [config.js](config.js), save, then reload the page. Keep the file in JavaScript object syntax and leave at least one service.

| Setting | What to change |
| --- | --- |
| `name`, `suffix`, `tagline`, `intro`, `about`, `address` | Replace the sample identity and copy. Each tagline or address entry starts a new line. |
| `services` | Set the name, numeric price in major currency units, positive whole minutes and illustration for each service. Order controls the first four cards and the initial selection. |
| `hours` | Keep all seven English day names. Give each day one opening and closing pair in 24-hour `HH:MM` format, or `null` for closed. Closing must be later on the same day. |
| `intervalMinutes` | Use a positive integer. Starts are spaced by this many minutes from opening. A service may finish exactly at closing. |
| `locale`, `currency` | Set display conventions and currency, for example `en-GB` and `GBP`. Prices are formatted without any exchange rate conversion. The interface copy stays in English. |
| `timeZone`, `timeZoneLabel` | Set an IANA zone such as `Europe/London` and a matching display label such as `London`. The date cutoff and same-day times use the shop clock. |

For example, add this entry inside the `services` array to offer a 20-minute service.

```js
{ name: "Neck cleanup", price: 12.50, minutes: 20, icon: "clipper" },
```

The included icons are `scissors`, `clipper`, `razor`, `comb`, `brush` and `pomade`. Supply a square `assets/<icon>.jpg` for additional illustrations. The scissors are the default.

Change colors and spacing in the `:root` section of [styles.css](styles.css). The logo is `assets/pole.svg`. Replace the three wide photos under `assets/` and update their alternative text in [index.html](index.html). Keep the main subject on the right so the headline stays legible. The gallery indicator assumes three photos.

## Limits and backend work

- [app.js](app.js) generates time choices from weekly hours, service duration and the device clock. There are no staff schedules, holidays, breaks, overnight shifts, special daylight-saving transition rules or conflict checks.
- The form uses a native dialog, browser validation and a local preview. The page policy blocks network connections and form submission. There is no endpoint, database, analytics or browser storage integration. Browser-managed autofill may still offer suggestions.
- To accept real requests, implement a backend and connect the form to it. Recheck service, price, time zone and availability on the server. Decide how to handle conflicts, errors, privacy, retention and confirmation. Allow the intended endpoint in the page policy and test the complete flow before changing the prototype notices.
- The site needs a modern browser with native dialog, date input and international date and number formatting support. The configuration is developer-edited and assumes valid values.

## Tests

The site has no runtime dependencies. The optional browser tests need Python 3, Python Playwright and its Chromium browser. With those available, run these commands from the project folder.

```sh
node --check config.js
node --check app.js
python -B tests/browser.py
```

Node is only used for the two syntax checks. The [browser tests](tests/browser.py) open the local file in headless Chromium, use a fixed clock and fictional values, and test five viewport widths, keyboard controls, time filtering, validation, editing and clearing. They check for outgoing requests and residual browser storage and try a different configuration in memory. They assume the supplied sample data, so update the expected values after customization.

For optional automated accessibility checks, place a trusted local copy of axe-core 4.10.3 at `.test-work/axe.min.js` before running the browser tests. No copy is needed to use the website. Automated checks do not cover every accessibility issue. Also review keyboard focus, screen reader announcements, text zoom and image contrast after changing the design.

## License for review

Consider the [MIT License](https://opensource.org/license/mit) for the starter code. It permits reuse and modification, including in commercial projects, while requiring preservation of its copyright and permission notices. **No project license has been applied.** If you choose MIT, add the full license text with your copyright year and holder in a top-level `LICENSE` file.

The locally bundled Latin webfonts are DM Sans and DM Serif Display from Fontsource. Keep the separate SIL Open Font License notices for [DM Sans](assets/fonts/dmsans-OFL.txt) and [DM Serif Display](assets/fonts/dmserifdisplay-OFL.txt) with the fonts. Review the sample brand and imagery separately before any distribution.
