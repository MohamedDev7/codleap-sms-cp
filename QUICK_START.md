# Quick Start Guide - SMS Gateway Control Panel

Get your SMS Gateway Control Panel up and running in minutes!

## 📋 Prerequisites

- Node.js 16.x or higher
- npm or yarn package manager
- A code editor (VS Code recommended)

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure API Endpoint

The API endpoint is already configured in `src/api/axios.js`. If you need to change it:

```javascript
// src/api/axios.js
export const SMSApi = axios.create({
  baseURL: "https://sms.codleap.com/api/v1/", // Change this URL
});
```

### Step 3: Start Development Server
```bash
npm run dev
```

The application will open at `http://localhost:5173`

### Step 4: Login

Use your SMS Gateway credentials to log in. If you don't have credentials yet, contact your administrator.

**Default test credentials (if available):**
- Email: demo@codleap.com
- Password: demo123

---

## 📱 Features Overview

### 1. Dashboard
- View real-time statistics
- Monitor SMS delivery rates
- Check current balance
- See recent activity

### 2. Send SMS
- Send to single or multiple recipients
- Add phone numbers with the "+" button or press Enter
- View character count and message segments
- See cost estimation before sending

### 3. SMS History
- View all sent messages
- Search by phone number or message content
- Filter by status (Delivered, Failed, Pending)
- Export history to CSV

### 4. Balance
- Check current balance
- View transaction history
- Top up your account
- Monitor spending

---

## 🎨 Responsive Design

### Mobile View
- Tap the menu icon (☰) in the top-left to open the sidebar
- All features are fully accessible on mobile
- Optimized for touch interactions

### Desktop View
- Fixed sidebar on the left
- Full-width content area
- Hover effects and tooltips

---

## 🔧 Common Tasks

### Sending Your First SMS

1. Navigate to "Send SMS" from the sidebar
2. Enter a phone number (e.g., +1234567890)
3. Click the "+" button or press Enter to add it
4. Type your message in the text area
5. Review the cost estimate
6. Click "Send SMS"

### Checking Message Status

1. Go to "SMS History"
2. Find your message in the list
3. Check the status badge:
   - 🟢 Green = Delivered
   - 🔴 Red = Failed
   - 🟡 Yellow = Pending

### Adding Balance

1. Navigate to "Balance"
2. Click "Top Up" button
3. Enter the amount (minimum $10)
4. Confirm the transaction

---

## 🐛 Troubleshooting

### Login Issues

**Problem:** "Invalid credentials" error

**Solution:**
- Verify your email and password
- Check if Caps Lock is on
- Contact your administrator for password reset

---

**Problem:** "Network error" or "Cannot connect"

**Solution:**
- Check your internet connection
- Verify the API endpoint in `src/api/axios.js`
- Check if the API server is running

---

### SMS Not Sending

**Problem:** "Insufficient balance" error

**Solution:**
- Check your balance in the Balance page
- Top up your account if needed

---

**Problem:** "Invalid phone number" error

**Solution:**
- Use international format: +[country code][number]
- Example: +1234567890 (not 1234567890)
- Remove spaces and special characters

---

### Page Not Loading

**Problem:** Blank page or loading spinner

**Solution:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Check browser console for errors (F12)
3. Restart the development server
4. Try a different browser

---

## 📊 Understanding Costs

- **Base Rate:** $0.05 per SMS segment
- **Segment Size:** 160 characters
- **Multi-segment:** Messages over 160 characters are split

**Examples:**
- 150 characters = 1 segment = $0.05
- 200 characters = 2 segments = $0.10
- 350 characters = 3 segments = $0.15

**Bulk Sending:**
- 10 recipients × 1 segment = $0.50
- 10 recipients × 2 segments = $1.00

---

## 🔐 Security Best Practices

1. **Never share your credentials**
2. **Log out when using shared devices**
3. **Use strong passwords**
4. **Monitor your transaction history regularly**
5. **Report suspicious activity immediately**

---

## 📱 Mobile App (Electron)

If you're using the Electron version:

### Start Electron App
```bash
npm run electron:dev
```

### Build Electron App
```bash
npm run electron:build
```

The installer will be in the `dist/` folder.

---

## 🎯 Tips & Tricks

### Keyboard Shortcuts
- **Enter** - Add phone number (when in phone input field)
- **Ctrl+/** - Focus search (in History page)

### Bulk SMS
1. Prepare a list of phone numbers
2. Add them one by one using the "+" button
3. They'll appear as chips that you can remove individually
4. Send to all at once

### Message Templates
Save frequently used messages in a text file for quick copy-paste.

### Export Data
Use the Export button in SMS History to download your data as CSV for:
- Record keeping
- Accounting
- Analytics in Excel/Google Sheets

---

## 🆘 Getting Help

### Documentation
- [Full README](./SMS_GATEWAY_README.md)
- [API Integration Guide](./API_INTEGRATION_GUIDE.md)

### Support Channels
- Email: support@codleap.com
- Documentation: https://codleap.com/docs/
- GitHub Issues: [Repository URL]

### Common Questions

**Q: Can I schedule SMS for later?**
A: This feature is planned for a future update.

**Q: Is there a limit on recipients?**
A: No hard limit, but rate limiting applies (100 requests/minute).

**Q: Can I upload contacts from CSV?**
A: This feature is planned for a future update.

**Q: How do I get a refund?**
A: Contact support with your transaction ID.

---

## 🎉 You're All Set!

You're now ready to use the SMS Gateway Control Panel. Start by:

1. ✅ Checking your balance
2. ✅ Sending a test SMS to yourself
3. ✅ Exploring the dashboard
4. ✅ Reviewing the SMS history

Happy messaging! 📱✨

---

**Need more help?** Check out the [Full Documentation](./SMS_GATEWAY_README.md) or contact support.

