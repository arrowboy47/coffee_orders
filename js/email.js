import { EMAIL_CONFIG } from './config.js';

/**
 * Send an order notification email via EmailJS.
 * If credentials aren't configured yet, logs to console instead.
 *
 * @param {{ drink: Drink, quantity: number }[]} orderItems
 * @param {number} total
 */
export async function sendOrderEmail(orderItems, total) {
  if (EMAIL_CONFIG.publicKey === 'YOUR_EMAILJS_PUBLIC_KEY') {
    console.log('[Dias Coffee] EmailJS not configured — order details:', orderItems, `Total: $${total.toFixed(2)}`);
    return;
  }

  const orderLines = orderItems
    .map(({ drink, quantity }) =>
      `${quantity}x ${drink.name}  —  $${(drink.cost * quantity).toFixed(2)}`
    )
    .join('\n');

  const params = {
    to_email:    EMAIL_CONFIG.toEmail,
    order_items: orderLines,
    order_total: `$${total.toFixed(2)}`,
    order_time:  new Date().toLocaleString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', hour: '2-digit', minute: '2-digit',
    }),
  };

  await window.emailjs.send(
    EMAIL_CONFIG.serviceId,
    EMAIL_CONFIG.templateId,
    params,
    EMAIL_CONFIG.publicKey,
  );
}
