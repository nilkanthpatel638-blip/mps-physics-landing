# WhatsApp booking confirmations: one-time setup

When a parent submits the booking form on the website, `api/book-call.js` sends them a
WhatsApp confirmation through Meta's WhatsApp Cloud API. The code does nothing until the
two Vercel environment variables below are set, so the form keeps working as before.

Cost: no monthly fee. Meta charges about ₹0.145 per confirmation (a "utility" message), so
100 bookings cost about ₹15. Replies to parents who message you first are free for the first
1,000 a month.

## 1. Create a Meta Business portfolio (5 min)
1. Open https://business.facebook.com and sign in with your Facebook account.
2. Create a business portfolio named **MP's Institute** if you don't have one.

## 2. Create the WhatsApp app (10 min)
1. Open https://developers.facebook.com, click **My Apps › Create App**.
2. Choose the use case **Connect with customers through WhatsApp**, give it a name
   (e.g. "MPs Website"), and link it to the MP's Institute business portfolio.
3. In the app, open **WhatsApp › API Setup**.

## 3. Add the sending phone number
1. In **API Setup**, click **Add phone number**.
2. Enter display name **MP's Institute**, category **Education**, then the number and the OTP.
   - A spare number that is not on WhatsApp is simplest.
   - To use the institute's existing WhatsApp Business app number, choose the option to
     connect your existing WhatsApp Business app and scan the QR code. Your chats stay in the app.
3. Copy the **Phone number ID** shown in API Setup (a long number). You'll need it in step 6.

## 4. Add a payment method
In **WhatsApp Manager › Overview › Add payment method**, add a card. Meta bills per message.

## 5. Create the message template
In **WhatsApp Manager › Message templates › Create template**:
- Category: **Utility**
- Name: `booking_confirmation`
- Language: **English**
- Body (copy exactly, keep the {{1}} {{2}} {{3}}):

  > Hello! Thank you for booking a free counselling call with MP's Institute for {{1}} ({{2}}). Your preferred time is {{3}}. Our team will call you shortly to confirm. Reply to this message if you have any questions.

- Sample values: {{1}} `Riya Shah`, {{2}} `Class 12 GSEB`, {{3}} `Evening 5-7 PM`
- Submit. Approval usually takes minutes to a few hours.

## 6. Create a permanent access token
1. Open **Business settings › Users › System users › Add**, name it "website", role **Admin**.
2. Click **Assign assets**: give it full control of the app and the WhatsApp account.
3. Click **Generate token**, pick the app, expiry **Never**, and tick
   `whatsapp_business_messaging` and `whatsapp_business_management`.
4. Copy the token. Treat it like a password: never paste it into the code or in chat.

## 7. Add the keys to Vercel
Vercel › mps-physics-landing › **Settings › Environment Variables**, add for Production:

| Name | Value |
|---|---|
| `WHATSAPP_TOKEN` | the token from step 6 |
| `WHATSAPP_PHONE_NUMBER_ID` | the Phone number ID from step 3 |

Optional: `WHATSAPP_TEMPLATE_NAME` (default `booking_confirmation`), `WHATSAPP_TEMPLATE_LANG`
(default `en`), `WHATSAPP_API_VERSION` (default `v23.0`).

Then **Deployments › latest › Redeploy** so the new keys take effect.

## 8. Test
Book a call on the website with your own mobile number. You should get the WhatsApp message
within a few seconds. If not, check Vercel › Logs for a line starting `WhatsApp send failed:`.
