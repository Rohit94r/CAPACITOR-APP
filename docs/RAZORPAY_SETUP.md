# Razorpay Setup Instructions

## Quick Fix for Payment Issue

The "Payment failed to initialize" error occurs because Razorpay credentials are not configured.

## Step 1: Create Razorpay Account

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up with your business details
3. Complete KYC verification (for live mode)

## Step 2: Get API Keys

### For Testing (Immediate):
1. Go to **Settings > API Keys**
2. Generate **Test Keys**
3. Copy:
   - **Key ID** (starts with `rzp_test_`)
   - **Key Secret**

### For Production (After KYC):
1. Generate **Live Keys** 
2. Copy:
   - **Key ID** (starts with `rzp_live_`)
   - **Key Secret**

## Step 3: Update Environment Variables

Replace in your `.env.local`:

```env
# For Testing
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_secret_key_here

# For Production (after KYC approval)
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_live_secret_key_here
```

## Step 4: Test Payment

1. Restart your development server: `npm run dev`
2. Try placing a canteen order
3. Use Razorpay test card numbers:
   - **Card**: 4111 1111 1111 1111
   - **CVV**: Any 3 digits
   - **Expiry**: Any future date

## Important Notes

### Test vs Live Mode
- **Test Mode**: Use `rzp_test_` keys for development
- **Live Mode**: Use `rzp_live_` keys for production (requires KYC)

### Security
- Never expose your **Key Secret** in frontend code
- Keep secrets in environment variables only
- Use different keys for development and production

### Webhook Setup (Optional)
For order status updates:
1. Go to **Settings > Webhooks**
2. Add webhook URL: `https://yourdomain.com/api/razorpay/webhook`
3. Select events: `payment.captured`, `payment.failed`

## Troubleshooting

### Common Issues:

1. **"Payment failed to initialize"**
   - Check if API keys are correctly set in `.env.local`
   - Ensure no spaces or extra characters in keys
   - Restart development server after updating env vars

2. **"Invalid key_id"**
   - Verify the Key ID format (should start with `rzp_test_` or `rzp_live_`)
   - Check for typos in the key

3. **"Authentication failed"**
   - Verify the Key Secret is correct
   - Ensure you're using matching test/live key pairs

### Testing Cards:

**Success Cards:**
- 4111 1111 1111 1111 (Visa)
- 5555 5555 5555 4444 (Mastercard)

**Failure Cards:**
- 4000 0000 0000 0002 (Declined)

## Quick Setup for Development

If you want to test immediately without setting up Razorpay:

1. Use these test credentials in `.env.local`:
```env
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_1234567890
RAZORPAY_KEY_SECRET=test_secret_key_1234567890
```

2. The payment will fail, but you can test the order flow

## Production Checklist

- [ ] Complete Razorpay KYC verification
- [ ] Generate live API keys
- [ ] Update environment variables with live keys
- [ ] Test with small amounts first
- [ ] Set up webhooks for order updates
- [ ] Configure settlement account

## Support

- Razorpay Documentation: https://razorpay.com/docs/
- Test Integration: https://razorpay.com/docs/payments/test-integration/
- Support: https://razorpay.com/support/