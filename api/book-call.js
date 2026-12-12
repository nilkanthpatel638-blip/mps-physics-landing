const SPREADSHEET_ID =
  process.env.GOOGLE_SPREADSHEET_ID || '1n7tM7ASm9ty4UqyBteGzWZzXs9Tc0IQR4TVSBe0zWVE';

/**
 * Normalize a 10-digit Indian mobile number into display (+91 XXXXXXXXXX) form.
 */
function normalizePhone(rawPhone) {
  const digits = String(rawPhone || '')
    .replace(/\D/g, '')
    .slice(-10);
  if (digits.length !== 10) {
    return null;
  }
  return {
    digits,
    display: `+91 ${digits}`,
  };
}

/** Format current time in Asia/Kolkata for readable spreadsheet entries. */
function formatIstTimestamp(date = new Date()) {
  try {
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return date.toISOString();
  }
}

/** Append the booking row via the bound Google Apps Script Web App webhook. */
async function syncToGoogleSheet(booking, env = process.env, fetchImpl = fetch) {
  const webhookUrl = String(env.GOOGLE_SCRIPT_WEBAPP_URL || '').trim();
  if (!webhookUrl) {
    return {
      ok: false,
      status: 'not_configured',
      error: 'GOOGLE_SCRIPT_WEBAPP_URL is not configured in Vercel environment variables.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const safePhone = String(booking.phoneDisplay || '').startsWith('+')
      ? `'${booking.phoneDisplay}`
      : booking.phoneDisplay;
    const resp = await fetchImpl(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        spreadsheetId: SPREADSHEET_ID,
        timestamp: booking.timestamp,
        name: booking.name,
        phone: safePhone,
        board: booking.board,
        slot: booking.slot,
        source: booking.source,
      }),
      signal: controller.signal,
    });
    const text = await resp.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    if (!resp.ok || (parsed && parsed.ok === false)) {
      return {
        ok: false,
        status: 'error',
        httpStatus: resp.status,
        error: (parsed && parsed.error) || `Apps Script returned HTTP ${resp.status}`,
      };
    }
    return { ok: true, status: 'synced', spreadsheetId: SPREADSHEET_ID };
  } catch (err) {
    return {
      ok: false,
      status: 'error',
      error: err && err.name === 'AbortError' ? 'Sheet webhook timed out' : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function parseJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw || '{}'));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  let body;
  try {
    body = await parseJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Invalid JSON request body' }));
    return;
  }

  const name = String(body.name || '').trim();
  const board = String(body.board || '').trim();
  const slot = String(body.slot || 'Flexible (Anytime 10 AM - 7 PM)').trim();
  const source = String(body.source || 'Website').trim();
  const phone = normalizePhone(body.phone);

  if (!name || !board || !phone) {
    res.statusCode = 400;
    res.end(
      JSON.stringify({
        ok: false,
        error: 'Name, Class & Board, and a valid 10-digit mobile number are required.',
      })
    );
    return;
  }

  const booking = {
    timestamp: String(body.timestamp || formatIstTimestamp()),
    name,
    board,
    slot,
    source,
    phoneDisplay: phone.display,
  };

  const sheetResult = await syncToGoogleSheet(booking);

  res.statusCode = 200;
  res.end(
    JSON.stringify({
      ok: true,
      booking: {
        timestamp: booking.timestamp,
        name: booking.name,
        phone: booking.phoneDisplay,
        board: booking.board,
        slot: booking.slot,
        source: booking.source,
      },
      sheet: sheetResult,
    })
  );
}

module.exports = handler;
module.exports.normalizePhone = normalizePhone;
module.exports.syncToGoogleSheet = syncToGoogleSheet;
