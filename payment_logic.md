# PayHero Payment Logic Documentation

> [!IMPORTANT]
> **CURRENT STATE: MANUAL PAYMENTS ACTIVE**
> The platform has been switched to manual M-Pesa payments (Buy Goods & Services). All PayHero STK Push logic in `PaymentModal.jsx`, `api/stk-push.js`, and `api/payment-status.js` has been commented out but preserved for future use.

This document explains the payment integration flow using PayHero STK Push in the platform. You can copy this setup and the environment variables to another workspace.

## 1. Environment Variables

To authorize requests to PayHero, the following environment variables must be defined in your `.env` file at the root of your project:

```env
# Define these in your .env file
VITE_PAYHERO_AUTH=Basic T3NOWDZIUld5MmtWNndJWTZseXM6aXBFNG02bUZ6SFJjN2hNeXBHVmVoR0NTaFdoZHdrdzc3Y0JsUDczbQ==
VITE_PAYHERO_CHANNEL_ID=6784
```

> **Note**: Both variables are accessible via `process.env.VITE_PAYHERO_AUTH` and `process.env.VITE_PAYHERO_CHANNEL_ID` in normal Node/Serverless endpoints since they are loaded by dotenv, or handled by the framework.

## 2. Payment Flow Overview

The payment workflow consists of three main components:
1. **Frontend Request (Client)**: Initiates the STK push by sending the phone number and amount.
2. **STK Push API (Serverless)**: Interacts with the PayHero API to trigger the M-Pesa prompt on the user's phone.
3. **Status Polling API (Serverless)**: Checks if the user completed the payment and verifies the success.

---

## 3. Sample Code & Implementation

### A. Initiating STK Push (`api/stk-push.js`)

This serverless endpoint receives the frontend request and triggers the PayHero STK Push.

```javascript
import dotenv from 'dotenv';
dotenv.config();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { amount, phone_number, customer_name, external_reference } = req.body;

  // Format phone number to 254... standard
  let cleanPhone = phone_number.replace(/[^0-9]/g, '');
  if (cleanPhone.startsWith('0')) cleanPhone = '254' + cleanPhone.substring(1);
  else if (cleanPhone.startsWith('+')) cleanPhone = cleanPhone.substring(1);
  if (!cleanPhone.startsWith('254')) cleanPhone = '254' + cleanPhone;

  const payHeroUrl = 'https://backend.payhero.co.ke/api/v2/payments';
  // Use env variables
  const auth = process.env.PAYHERO_BASIC_AUTH || process.env.VITE_PAYHERO_AUTH;
  const channelId = process.env.PAYHERO_CHANNEL_ID || process.env.VITE_PAYHERO_CHANNEL_ID;

  try {
    const response = await fetch(payHeroUrl, {
      method: 'POST',
      headers: {
        'Authorization': auth,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount,
        phone_number: cleanPhone,
        channel_id: parseInt(channelId),
        provider: "m-pesa",
        external_reference: external_reference || `INV-${Date.now()}`,
        customer_name: customer_name || "Customer",
        callback_url: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || 'your-fallback.vercel.app'}/api/callback`
      })
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
```

### B. Checking Payment Status (`api/payment-status.js`)

Once the STK push successfully triggers, the frontend periodically polls the status endpoint using the reference code returned by PayHero.

```javascript
export default async function handler(req, res) {
  const { reference } = req.query;

  if (!reference) return res.status(400).json({ error: 'Reference is required' });

  const payHeroStatusUrl = `https://backend.payhero.co.ke/api/v2/transaction-status?reference=${reference}`;
  const auth = process.env.PAYHERO_BASIC_AUTH || process.env.VITE_PAYHERO_AUTH;

  try {
    const response = await fetch(payHeroStatusUrl, {
      method: 'GET',
      headers: {
        'Authorization': auth,
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    
    // Normalize PayHero status string
    const statusMap = {
      'SUCCESS': 'success',
      'FAILED': 'failed',
      'CANCELLED': 'failed',
      'PENDING': 'pending',
    };

    const status = statusMap[data.status] || 'pending';
    return res.status(200).json({ status, raw: data.status, full: data });
  } catch (error) {
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
```

### C. Frontend Integration (`PaymentModal.jsx` style logic)

The frontend is responsible for calling `/api/stk-push` and then immediately starting a polling mechanism to check `/api/payment-status`.

```javascript
// Example Frontend function to process payment
async function handlePayment(amount, phone) {
  try {
    // 1. Trigger STK Push
    const pushRes = await fetch('/api/stk-push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, phone_number: phone })
    });
    const pushData = await pushRes.json();

    if (pushData.status === 'SUCCESS' || pushData.status === 'QUEUED' || pushData.success === true) {
       const reference = pushData.reference;
       
       // 2. Poll for status (Check every 7 seconds)
       const pollStatus = async () => {
         const statusRes = await fetch(`/api/payment-status?reference=${reference}`);
         const statusData = await statusRes.json();

         if (statusData.status === 'success') {
            alert('Payment completed successfully!');
            // Complete user action (unlock plan/save tasks)
         } else if (statusData.status === 'failed') {
            alert('Payment failed or cancelled.');
         } else {
            // Check again after 7 seconds
            setTimeout(pollStatus, 7000);
         }
       };

       // Wait a bit before checking the first time 
       setTimeout(pollStatus, 5000);
    }
  } catch (err) {
    console.error('Payment Error', err);
  }
}
```
