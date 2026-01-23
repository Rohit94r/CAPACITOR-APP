import twilio from 'twilio';

const getTwilioClient = () => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
    return null;
  }
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
};

export const sendOrderWhatsApp = async (phone: string, orderData: any) => {
  const client = getTwilioClient();
  
  if (!client) {
    console.log('Twilio not configured, skipping WhatsApp notification');
    return false;
  }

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