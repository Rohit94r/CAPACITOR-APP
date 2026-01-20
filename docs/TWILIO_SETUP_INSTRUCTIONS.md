# Twilio SMS Setup Instructions

## Overview
WhatsApp Cloud API has been replaced with Twilio SMS for order notifications. This provides more reliable delivery and easier setup.

## Step 1: Create Twilio Account

1. Go to [Twilio Console](https://console.twilio.com/)
2. Sign up for a free account
3. Verify your phone number
4. You'll get $15 free credit for testing

## Step 2: Get Twilio Credentials

1. In Twilio Console, go to **Account > API keys & tokens**
2. Copy the following values:
   - **Account SID** (starts with AC...)
   - **Auth Token** (click to reveal)

## Step 3: Get a Phone Number

1. Go to **Phone Numbers > Manage > Buy a number**
2. Choose a number from your country
3. For India: Select a number with SMS capability
4. Purchase the number (costs ~$1/month)

## Step 4: Update Environment Variables

Update your `.env.local` file with:

```env
# Twilio Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

## Step 5: Install Dependencies

Run in your frontend directory:

```bash
npm install twilio
```

## Step 6: Test the Setup

1. Start your development server: `npm run dev`
2. Place a test canteen order
3. Check if SMS is sent to the configured number

## Important Notes

### Phone Number Format
- Always use international format: `+91xxxxxxxxxx` for India
- Update the canteen owner's phone number in the code if needed

### SMS Costs
- Twilio charges per SMS sent (~$0.0075 per SMS in India)
- Monitor usage in Twilio Console
- Set up billing alerts to avoid unexpected charges

### Production Deployment
- Verify your Twilio account for production use
- Add your domain to Twilio's allowed origins
- Consider using Twilio's Messaging Services for better delivery

## Troubleshooting

### Common Issues:

1. **SMS not sending**
   - Check Twilio credentials in environment variables
   - Verify phone number format
   - Check Twilio Console logs

2. **Invalid phone number error**
   - Ensure phone number includes country code
   - Use international format (+91xxxxxxxxxx)

3. **Authentication error**
   - Verify Account SID and Auth Token
   - Check for any extra spaces in environment variables

### Testing in Development

For testing without sending actual SMS:
- The code will log messages to console if Twilio credentials are not configured
- Check browser console and server logs for message content

## Code Changes Made

1. **Replaced WhatsApp API with Twilio SMS**
   - Updated `/api/sms/send/route.ts`
   - Modified canteen order notification system

2. **Updated Dependencies**
   - Added `twilio` package to package.json

3. **Environment Variables**
   - Removed WhatsApp variables
   - Added Twilio configuration

## Next Steps

1. Set up Twilio account and get credentials
2. Update environment variables
3. Install dependencies: `npm install`
4. Test with a canteen order
5. Deploy to production with proper Twilio configuration

## Support

- Twilio Documentation: https://www.twilio.com/docs/sms
- Twilio Console: https://console.twilio.com/
- For issues, check Twilio Console logs and error messages