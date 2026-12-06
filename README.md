# FoxAPIs for Google Sheets

Three custom functions for Google Sheets that call [FoxAPIs](https://foxapis.com/docs?ref=gh-sheets):

| Function | What it returns |
|---|---|
| `=FOXAPIS_FINDEMAIL("acme.com", "Jane Example")` | a work email and its check status, or "not found" |
| `=FOXAPIS_FORMD("CA", 10)` | recent private fundraising filings (SEC Form D) in a state, as a table |
| `=FOXAPIS_LAYOFFS("Acme", 10)` | layoff notices that name a company, as a table |

A call that finds nothing is not charged. Prices are in credits, listed on https://foxapis.com/pricing?ref=gh-sheets. Get a free key at https://foxapis.com/trial?ref=gh-sheets (it starts with `fxp_`).

## Set up (about two minutes)

1. In a sheet, open **Extensions > Apps Script** and paste the contents of `Code.gs` over the sample code. Save.
2. Store your key as a script property named `FOXAPIS_KEY`. The key is read from your own script properties and is never in this repository. (Apps Script keeps script properties in the project settings; Google's screen names can change, see https://developers.google.com/apps-script/reference/properties/properties-service.)
3. In a cell, type one of the functions above.

If a cell shows a permission error, run any function once from the Apps Script editor so Google can ask you to allow the script to reach the web.

## Things to know

- Google's rules for custom functions apply (https://developers.google.com/apps-script/guides/sheets/functions): a custom function must finish within 30 seconds, and it may use URL Fetch, Properties and Cache among the supported services.
- Answers are cached for six hours, so a sheet that recalculates does not repeat a paid call. Dragging a function down a long column makes one call per row: try a few rows first.
- Do not share a sheet with the script property set to a key you cannot afford to lose; set a monthly credit limit for the key on your FoxAPIs account page first.
- The functions were tested against stand-ins for the Apps Script services, not inside a live Google Sheet: report problems as an issue.

## Licence

MIT. FoxAPIs is not affiliated with or endorsed by Google.

---

Part of the Fox family, made by one developer: [FoxAPIs](https://foxapis.com), [FoxPlug](https://foxplug.com), [GetFoxChat](https://getfoxchat.com) and [MentionFox](https://mentionfox.com). Every product is listed at https://github.com/OsakaSaul/OsakaSaul .
