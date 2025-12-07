# SMS Gateway API Integration Guide

This document provides detailed information about the API endpoints expected by the SMS Gateway Control Panel.

## Base URL

```
https://sms.codleap.com/api/v1/
```

## Authentication

All API requests (except login) require a Bearer token in the Authorization header:

```
Authorization: Bearer <token>
```

The token is obtained from the login endpoint and stored in localStorage as `SMStoken`.

---

## Endpoints

### 1. Authentication

#### Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "user_123",
    "name": "John Doe",
    "email": "user@example.com",
    "avatar": "https://example.com/avatar.jpg"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "message": "Invalid credentials"
}
```

---

### 2. Dashboard

#### Get Dashboard Statistics
```http
GET /dashboard/stats
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "totalSent": 1250,
  "delivered": 1180,
  "failed": 70,
  "balance": 150.50,
  "thisMonth": 320
}
```

---

### 3. SMS Operations

#### Send SMS
```http
POST /sms/send
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "recipients": ["+1234567890", "+9876543210"],
  "message": "Hello, this is a test message!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "SMS sent successfully",
  "sent": 2,
  "failed": 0,
  "cost": 0.10
}
```

**Error Response (400 Bad Request):**
```json
{
  "message": "Invalid phone number format"
}
```

**Error Response (402 Payment Required):**
```json
{
  "message": "Insufficient balance"
}
```

---

#### Get SMS History
```http
GET /sms/history?page=1&limit=10
```

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

**Response (200 OK):**
```json
{
  "messages": [
    {
      "id": "msg_123",
      "recipient": "+1234567890",
      "message": "Hello, this is a test message!",
      "status": "delivered",
      "cost": 0.05,
      "createdAt": "2024-01-15T10:30:00Z"
    },
    {
      "id": "msg_124",
      "recipient": "+9876543210",
      "message": "Another test message",
      "status": "pending",
      "cost": 0.05,
      "createdAt": "2024-01-15T10:25:00Z"
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "totalMessages": 50
}
```

**Status Values:**
- `delivered`: Message successfully delivered
- `failed`: Message delivery failed
- `pending`: Message is being processed

---

#### Export SMS History
```http
GET /sms/export
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
Returns a CSV file with the following columns:
- Date & Time
- Recipient
- Message
- Status
- Cost

**Content-Type:** `text/csv`

---

### 4. Balance Management

#### Get Current Balance
```http
GET /balance
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "balance": 150.50,
  "currency": "USD"
}
```

---

#### Get Transaction History
```http
GET /balance/transactions
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "transactions": [
    {
      "id": "txn_123",
      "type": "credit",
      "amount": 100.00,
      "description": "Account top-up",
      "createdAt": "2024-01-15T09:00:00Z"
    },
    {
      "id": "txn_124",
      "type": "debit",
      "amount": 0.05,
      "description": "SMS to +1234567890",
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

**Transaction Types:**
- `credit`: Money added to account
- `debit`: Money deducted from account

---

#### Top Up Balance
```http
POST /balance/topup
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "amount": 50.00
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Top-up successful",
  "newBalance": 200.50,
  "transactionId": "txn_125"
}
```

**Error Response (400 Bad Request):**
```json
{
  "message": "Minimum top-up amount is $10.00"
}
```

---

## Error Handling

All endpoints may return the following error responses:

### 401 Unauthorized
```json
{
  "message": "Invalid or expired token"
}
```

### 403 Forbidden
```json
{
  "message": "Access denied"
}
```

### 500 Internal Server Error
```json
{
  "message": "An error occurred while processing your request"
}
```

---

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Rate Limit:** 100 requests per minute per user
- **Headers:**
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when the limit resets (Unix timestamp)

**Response (429 Too Many Requests):**
```json
{
  "message": "Rate limit exceeded. Please try again later."
}
```

---

## Webhooks (Optional)

If your API supports webhooks for delivery status updates:

### Webhook Payload
```json
{
  "event": "sms.delivered",
  "messageId": "msg_123",
  "recipient": "+1234567890",
  "status": "delivered",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Event Types:**
- `sms.delivered`: Message successfully delivered
- `sms.failed`: Message delivery failed
- `sms.pending`: Message is being processed

---

## Testing

### Sample cURL Commands

**Login:**
```bash
curl -X POST https://sms.codleap.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Send SMS:**
```bash
curl -X POST https://sms.codleap.com/api/v1/sms/send \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"recipients":["+1234567890"],"message":"Test message"}'
```

**Get Balance:**
```bash
curl -X GET https://sms.codleap.com/api/v1/balance \
  -H "Authorization: Bearer <token>"
```

---

## Notes

1. All timestamps are in ISO 8601 format (UTC)
2. Phone numbers should be in E.164 format (e.g., +1234567890)
3. SMS cost is calculated at $0.05 per message segment (160 characters)
4. Messages longer than 160 characters are split into multiple segments
5. The API uses JSON for all request and response bodies (except CSV export)

---

## Support

For API-related issues or questions, please contact:
- Email: support@codleap.com
- Documentation: https://codleap.com/docs/

---

Last Updated: 2024-01-15

