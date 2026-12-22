/**
 * Contact-form endpoint for the portfolio. Paste into Extensions > Apps Script of a NEW Google Sheet,
 * then Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * Each submission becomes one row: Timestamp, Name, Email, Subject, Message.
 */
const SHEET_NAME = 'Messages';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return json_({ result: 'success' });          // honeypot: bots fill this hidden field
    if (!p.name || !p.email || !p.message) return json_({ result: 'error', error: 'Missing fields' });
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(['Timestamp', 'Name', 'Email', 'Subject', 'Message']);
    sheet.appendRow([new Date(), clean_(p.name), clean_(p.email), clean_(p.subject), clean_(p.message)]);
    return json_({ result: 'success' });
  } catch (err) {
    return json_({ result: 'error', error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function doGet() {                                              // opening the URL in a browser shows it is live
  return json_({ result: 'ok', info: 'Contact form endpoint is live' });
}

// Limit length and stop spreadsheet formula injection (values starting with = + - @)
function clean_(v) {
  v = String(v || '').slice(0, 5000);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
