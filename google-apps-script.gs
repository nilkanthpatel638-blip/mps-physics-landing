/**
 * MP's Institute of Physics — Book a Call -> Google Sheets Sync
 *
 * Spreadsheet: "MP's Institute - Book a Call Leads"
 * Sheet ID: 1n7tM7ASm9ty4UqyBteGzWZzXs9Tc0IQR4TVSBe0zWVE
 * Tab Name: Call Bookings
 *
 * Setup (one-time, under mpinstitute1111@gmail.com):
 * 1. Open the spreadsheet -> Extensions -> Apps Script.
 * 2. Paste this entire file and click Save.
 * 3. Click Deploy -> New deployment -> Type: Web app.
 *    - Execute as: Me (mpinstitute1111@gmail.com)
 *    - Who has access: Anyone
 * 4. Authorize & copy the Web App URL (ends with /exec), then paste it into
 *    GOOGLE_SCRIPT_WEBAPP_URL in script.js (or share it in chat so it can be deployed).
 */

const SPREADSHEET_ID = '1n7tM7ASm9ty4UqyBteGzWZzXs9Tc0IQR4TVSBe0zWVE';
const SHEET_NAME = 'Call Bookings';
const HEADERS = [
  'Timestamp',
  'Student / Parent Name',
  'Mobile (+91)',
  'Class & Board',
  'Preferred Call Slot',
  'Source',
];

function getTargetSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({ ok: true, sheet: SHEET_NAME, spreadsheetId: SPREADSHEET_ID })
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || '{}';
    const data = JSON.parse(raw);
    const sheet = getTargetSheet_();

    const istTimestamp =
      data.timestamp ||
      Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd MMM yyyy, hh:mm:ss a');

    sheet.appendRow([
      istTimestamp,
      String(data.name || '').trim(),
      String(data.phone || '').trim(),
      String(data.board || '').trim(),
      String(data.slot || '').trim(),
      String(data.source || 'Website').trim(),
    ]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
