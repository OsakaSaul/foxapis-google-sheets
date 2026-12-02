/**
 * FoxAPIs custom functions for Google Sheets.
 *
 * Setup: paste this file into Extensions > Apps Script, then store your FoxAPIs key as the script property FOXAPIS_KEY
 * (the key starts with fxp_; a free key: https://foxapis.com/trial). The key is read from your own script properties; it is never in this file.
 * Docs: https://foxapis.com/docs     Each call that finds something spends credits; a call that finds nothing is not charged.
 *
 * Google's own limits for custom functions apply (https://developers.google.com/apps-script/guides/sheets/functions):
 * a custom function must finish within 30 seconds, and may use URL Fetch, Properties and Cache among the supported services.
 * Answers are cached for six hours so a sheet that recalculates does not repeat a paid call.
 */

var FOXAPIS_BASE_ = 'https://api.foxapis.com';
var FOXAPIS_CACHE_SECONDS_ = 21600;

function foxapisKey_() {
  var key = PropertiesService.getScriptProperties().getProperty('FOXAPIS_KEY');
  if (!key) throw new Error('Set the script property FOXAPIS_KEY to your FoxAPIs key (free key: https://foxapis.com/trial)');
  return key;
}

function foxapisFetch_(method, path, params) {
  var key = foxapisKey_();
  var url = FOXAPIS_BASE_ + path;
  var options = { method: method, headers: { Authorization: 'Bearer ' + key }, muteHttpExceptions: true };
  if (method === 'get') {
    var q = Object.keys(params).filter(function (k) { return params[k] !== '' && params[k] != null; })
      .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); }).join('&');
    if (q) url += '?' + q;
  } else {
    options.contentType = 'application/json';
    options.payload = JSON.stringify(params);
  }
  var cache = CacheService.getScriptCache();
  var digest = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, method + ' ' + url + ' ' + (options.payload || '')));
  var hit = cache.get(digest);
  if (hit) return JSON.parse(hit);
  var res = UrlFetchApp.fetch(url, options);
  var code = res.getResponseCode();
  var text = res.getContentText();
  if (code < 200 || code >= 300) throw new Error('FoxAPIs answered ' + code + ': ' + text.slice(0, 200));
  if (text.length < 90000) cache.put(digest, text, FOXAPIS_CACHE_SECONDS_);
  return JSON.parse(text);
}

/**
 * Find a work email for a person at a company.
 * @param {string} website The company website, for example acme.com
 * @param {string} name The person's full name (optional)
 * @return {string} The email with its check status, or "not found".
 * @customfunction
 */
function FOXAPIS_FINDEMAIL(website, name) {
  if (!website) throw new Error('Give a company website, for example acme.com');
  var body = { website: String(website) };
  if (name) body.name = String(name);
  var r = foxapisFetch_('post', '/v1/find_email', body);
  return r.email ? r.email + ' (' + r.email_status + ')' : 'not found';
}

/**
 * Recent private fundraising filings (SEC Form D) in a US state.
 * @param {string} state Two-letter US state, for example CA
 * @param {number} limit How many filings, default 10
 * @return {Array<Array<string>>} A header row and one row per filing.
 * @customfunction
 */
function FOXAPIS_FORMD(state, limit) {
  if (!state) throw new Error('Give a two-letter US state, for example CA');
  var r = foxapisFetch_('get', '/v1/raises/form-d/list', { state: String(state).toUpperCase(), limit: limit || 10 });
  var rows = (r.rows || []).map(function (x) { return [x.issuer || '', x.filed || '', x.state || '', x.sold_usd != null ? x.sold_usd : '']; });
  return [['Company', 'Filed', 'State', 'Sold (USD)']].concat(rows);
}

/**
 * Layoff notices that name a company.
 * @param {string} company Part of the company name
 * @param {number} limit How many notices, default 10
 * @return {Array<Array<string>>} A header row and one row per notice.
 * @customfunction
 */
function FOXAPIS_LAYOFFS(company, limit) {
  if (!company) throw new Error('Give part of a company name');
  var r = foxapisFetch_('get', '/v1/layoffs/list', { company: String(company), limit: limit || 10 });
  var rows = (r.rows || []).map(function (x) { return [x.company || '', x.date || '', x.state || '', x.employees != null ? x.employees : '']; });
  return [['Company', 'Notice date', 'State', 'Employees']].concat(rows);
}
