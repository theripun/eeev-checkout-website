# Eeeve Checkout Website

A secure checkout website for processing event registration payments. This website receives encrypted payment data from the main Eeeve website and processes payments through PhonePe integration.

## Features

- **Secure Data Transfer**: Receives encrypted payment data via URL parameters
- **Payment Processing**: Integrates with PhonePe payment gateway
- **Real-time Status**: Shows payment status and confirmation
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Comprehensive error handling and user feedback

## How It Works

1. **Data Reception**: The checkout website receives encrypted payment data via URL parameters
2. **Decryption**: Decrypts the payment data using AES encryption
3. **Payment Creation**: Calls the server API to create a PhonePe payment
4. **Redirect**: Redirects user to PhonePe payment page
5. **Status Check**: Handles payment status callbacks and shows results

## Setup

### Prerequisites

- Node.js 18+ 
- pnpm
- Access to the Eeeve server API

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Create environment file:
```bash
cp .env.local.example .env.local
```

3. Configure environment variables:
```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Encryption Key (must match the main website)
NEXT_PUBLIC_ENCRYPTION_KEY=your-secret-key-here-change-this-in-production

# Checkout Website URL
NEXT_PUBLIC_CHECKOUT_URL=http://localhost:3001
```

4. Start development server:
```bash
pnpm dev
```

The checkout website will be available at `http://localhost:3001`

## API Integration

The checkout website communicates with the Eeeve server API for:

- Creating payments (`POST /api/payments/create`)
- Checking payment status (`GET /api/payments/status/:merchantOrderId`)

## Security

- **Encryption**: All payment data is encrypted using AES-256
- **Data Validation**: Validates payment data structure and timestamp
- **HTTPS**: Should be deployed with HTTPS in production
- **Environment Variables**: Sensitive data stored in environment variables

## Pages

### `/` - Checkout Page
- Receives encrypted payment data
- Shows payment details and attendee information
- Initiates payment processing

### `/status` - Payment Status Page
- Handles payment callbacks from PhonePe
- Shows payment success/failure status
- Displays transaction details

## Data Flow

1. **Main Website** → Encrypts payment data → Redirects to checkout
2. **Checkout Website** → Decrypts data → Shows payment form
3. **User** → Clicks pay → Checkout calls server API
4. **Server** → Creates PhonePe payment → Returns redirect URL
5. **Checkout** → Redirects to PhonePe → User completes payment
6. **PhonePe** → Redirects back to status page → Shows result

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_API_URL` | Eeeve server API URL | Yes |
| `NEXT_PUBLIC_ENCRYPTION_KEY` | AES encryption key | Yes |
| `NEXT_PUBLIC_CHECKOUT_URL` | Checkout website URL | Yes |

## Deployment

1. Build the application:
```bash
pnpm build
```

2. Start production server:
```bash
pnpm start
```

3. Configure reverse proxy (nginx example):
```nginx
server {
    listen 80;
    server_name checkout.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Troubleshooting

### Common Issues

1. **Encryption Error**: Ensure encryption keys match between main website and checkout
2. **API Connection Error**: Check if the server API is running and accessible
3. **Payment Creation Failed**: Verify PhonePe credentials in server configuration

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Eeeve event management platform.
