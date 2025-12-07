# SMS Gateway Control Panel

A modern, responsive SMS Gateway Control Panel built with React, HeroUI, and Tailwind CSS. This application provides a comprehensive interface for managing SMS campaigns, tracking message history, and monitoring account balance.

## 🚀 Features

### 📱 Responsive Design
- **Mobile-First Approach**: Optimized for mobile devices with a collapsible sidebar
- **Desktop Support**: Full-featured sidebar navigation for larger screens
- **Adaptive UI**: Seamlessly transitions between mobile and desktop layouts

### 🎯 Core Functionality

1. **Dashboard**
   - Real-time statistics overview
   - Total SMS sent, delivered, and failed counts
   - Current balance display
   - Recent activity feed
   - Quick stats with delivery rates

2. **Send SMS**
   - Send to single or multiple recipients
   - Character counter with multi-message support
   - Cost estimation before sending
   - Phone number management with chips
   - Message preview

3. **SMS History**
   - Paginated message history
   - Search functionality
   - Status tracking (Delivered, Failed, Pending)
   - Export to CSV
   - Detailed message information

4. **Balance Management**
   - Current balance display
   - Top-up functionality
   - Transaction history
   - Credit/Debit tracking
   - Quick statistics

5. **Authentication**
   - Secure login system
   - Token-based authentication
   - Protected routes
   - Auto-redirect for authenticated users

## 🛠️ Technology Stack

- **React 18.2.0** - UI Framework
- **HeroUI 2.7.4** - Component Library
- **React Router DOM 6.21.1** - Routing
- **Axios 1.6.5** - HTTP Client
- **Tailwind CSS 3.4.17** - Styling
- **Lucide React** - Icons
- **React Toastify** - Notifications
- **Framer Motion** - Animations

## 📁 Project Structure

```
src/
├── api/
│   └── axios.js              # API configuration with interceptors
├── components/
│   └── Layout.jsx            # Main layout with responsive sidebar
├── pages/
│   ├── Login.jsx             # Authentication page
│   ├── Dashboard.jsx         # Dashboard with statistics
│   ├── SendSMS.jsx           # SMS sending interface
│   ├── SMSHistory.jsx        # Message history viewer
│   └── Balance.jsx           # Balance management
├── store/
│   └── auth-context.jsx      # Authentication context
├── App.jsx                   # Main app component with routing
└── main.jsx                  # Application entry point
```

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd sms-cp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   Update the `baseURL` in `src/api/axios.js`:
   ```javascript
   export const SMSApi = axios.create({
     baseURL: "https://sms.codleap.com/api/v1/",
   });
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 🔌 API Integration

The application expects the following API endpoints:

### Authentication
- `POST /api/v1/auth/login` - User login

### Dashboard
- `GET /api/v1/dashboard/stats` - Get dashboard statistics

### SMS Operations
- `POST /api/v1/sms/send` - Send SMS messages
- `GET /api/v1/sms/history` - Get message history (paginated)
- `GET /api/v1/sms/export` - Export history to CSV

### Balance
- `GET /api/v1/balance` - Get current balance
- `GET /api/v1/balance/transactions` - Get transaction history
- `POST /api/v1/balance/topup` - Top up balance

## 📱 Responsive Breakpoints

- **Mobile**: < 1024px (Collapsible navbar menu)
- **Desktop**: ≥ 1024px (Fixed sidebar)

## 🎨 Customization

### Theme Configuration
The application uses HeroUI's theming system. Customize colors in `tailwind.config.js`:

```javascript
heroui({
  themes: {
    light: {
      colors: {
        primary: { ... },
        secondary: { ... },
        // ... more colors
      }
    }
  }
})
```

### Styling
- Global styles: `src/index.css`
- Component-specific styles: Inline with Tailwind classes
- Custom utilities: Add to `tailwind.config.js`

## 🔐 Authentication Flow

1. User enters credentials on login page
2. Token is stored in `localStorage` as `SMStoken`
3. Axios interceptor adds token to all requests
4. Protected routes check for token presence
5. Logout clears token and redirects to login

## 📊 Data Models

### SMS Message
```javascript
{
  recipient: string,
  message: string,
  status: "delivered" | "failed" | "pending",
  cost: number,
  createdAt: Date
}
```

### Transaction
```javascript
{
  type: "credit" | "debit",
  amount: number,
  description: string,
  createdAt: Date
}
```

## 🚀 Deployment

### Vite Build
```bash
npm run build
```
Output will be in the `build/` directory.

### Electron Build
```bash
npm run electron:build
```

## 📝 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=https://sms.codleap.com/api/v1/
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- None at the moment

## 📞 Support

For support, please contact the development team or open an issue in the repository.

## 🎯 Future Enhancements

- [ ] Bulk SMS upload via CSV
- [ ] SMS templates
- [ ] Scheduled SMS sending
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] SMS delivery webhooks
- [ ] Contact management
- [ ] Group messaging
- [ ] API key management

---

Built with ❤️ using React and HeroUI

