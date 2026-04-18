// =====================================================
// DIAS COFFEE — Configuration
// =====================================================

// --- Personalization ---
export const SHOP_CONFIG = {
  name: "AK's Coffee",
  tagline: 'Where every cup tells a story',
  ownerName: 'your love', // e.g. "Sofia" — shows in the order confirmation
};

// --- EmailJS Setup ---
// 1. Sign up for free at https://www.emailjs.com
// 2. Add an Email Service (connect your Gmail/Outlook/etc.)
// 3. Create an Email Template using the variables below:
//
//    Subject: New Order from Dias Coffee ☕
//    Body:
//      New order received!
//
//      Items:
//      {{order_items}}
//
//      Total: {{order_total}}
//      Time:  {{order_time}}
//
// 4. Copy your Public Key, Service ID, and Template ID below.
// 5. Set toEmail to the address where you want to receive orders.

export const EMAIL_CONFIG = {
  publicKey:  'Q7JJfYj7OAXkxbc4Q',
  serviceId:  'service_q79xtjk',
  templateId: 'template_3dfc4qi',
  toEmail:    'aidenquinkelly@gmail.com',
};
