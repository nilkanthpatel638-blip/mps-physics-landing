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

/**
 * Send the parent a WhatsApp booking confirmation through the Meta WhatsApp Cloud API.
 * Uses an approved "utility" message template. Does nothing until the env vars are set,
 * so the form keeps working exactly as before.
 *
 * Vercel env vars:
 *   WHATSAPP_TOKEN            permanent System User access token (secret)
 *   WHATSAPP_PHONE_NUMBER_ID  phone number ID from WhatsApp Manager / API Setup
 *   WHATSAPP_TEMPLATE_NAME    optional, default "booking_confirmation"
 *   WHATSAPP_TEMPLATE_LANG    optional, default "en"
 *   WHATSAPP_API_VERSION      optional, default "v23.0"
 *
 * Template body must have 3 variables: {{1}} student name, {{2}} class & board, {{3}} preferred slot.
 */
async function sendWhatsAppConfirmation(booking, phoneDigits, env = process.env, fetchImpl = fetch) {
  const token = String(env.WHATSAPP_TOKEN || '').trim();
  const phoneNumberId = String(env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  if (!token || !phoneNumberId) {
    return { ok: false, status: 'not_configured' };
  }
  const templateName = String(env.WHATSAPP_TEMPLATE_NAME || 'booking_confirmation').trim();
  const templateLang = String(env.WHATSAPP_TEMPLATE_LANG || 'en').trim();
  const apiVersion = String(env.WHATSAPP_API_VERSION || 'v23.0').trim();

  // Template variables cannot contain newlines/tabs or 4+ consecutive spaces.
  const clean = (v) =>
    String(v || '-')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/ {2,}/g, ' ')
      .trim()
      .slice(0, 200) || '-';

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const resp = await fetchImpl(
      `https://graph.facebook.com/${apiVersion}/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: `91${phoneDigits}`,
          type: 'template',
          template: {
            name: templateName,
            language: { code: templateLang },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: clean(booking.name) },
                  { type: 'text', text: clean(booking.board) },
                  { type: 'text', text: clean(booking.slot) },
                ],
              },
            ],
          },
        }),
        signal: controller.signal,
      }
    );
    let parsed = null;
    try {
      parsed = await resp.json();
    } catch {
      parsed = null;
    }
    if (!resp.ok) {
      const errMsg = (parsed && parsed.error && parsed.error.message) || `HTTP ${resp.status}`;
      console.error('WhatsApp send failed:', errMsg);
      return { ok: false, status: 'error', error: errMsg };
    }
    return { ok: true, status: 'sent' };
  } catch (err) {
    const errMsg = err && err.name === 'AbortError' ? 'WhatsApp API timed out' : String(err);
    console.error('WhatsApp send failed:', errMsg);
    return { ok: false, status: 'error', error: errMsg };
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

  const [sheetResult, whatsappResult] = await Promise.all([
    syncToGoogleSheet(booking),
    sendWhatsAppConfirmation(booking, phone.digits),
  ]);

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
      whatsapp: { status: whatsappResult.status },
    })
  );
}

module.exports = handler;
module.exports.normalizePhone = normalizePhone;
module.exports.syncToGoogleSheet = syncToGoogleSheet;
module.exports.sendWhatsAppConfirmation = sendWhatsAppConfirmation;
