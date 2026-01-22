import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export const sendOrderWhatsApp = async (phone: string, orderData: any) => {
  const message = `🍽️ Order #${orderData.id.slice(0, 8)}
${orderData.canteen_name}
Items: ${orderData.items.length}
Total: ₹${orderData.total_price}
Status: ${orderData.status.toUpperCase()}`;
  
  try {
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: `whatsapp:+91${phone}`,
      body: message
    });
    return true;
  } catch (error) {
    console.error('WhatsApp failed:', error);
    return false;
  }
};