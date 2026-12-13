# Customer Verification Management - Admin Dashboard

## Overview

The Customer Verification Management feature allows administrators to manage customer verification status directly from the admin dashboard. This includes updating email and phone verification status, resending verification emails, and handling OTP verification for phone numbers.

## Features

### 1. Verification Status Management
- **Toggle Email Verification**: Admins can manually verify or unverify customer email addresses
- **Toggle Phone Verification**: Admins can manually verify or unverify customer phone numbers
- **Real-time Updates**: Changes are reflected immediately in the customer list

### 2. Email Verification
- **Resend Verification Email**: Send new verification emails to unverified customers
- **Automatic Token Generation**: New verification tokens are generated for each resend
- **Email Validation**: Only sends to customers with valid email addresses

### 3. Phone Verification
- **Send OTP**: Generate and send OTP to customer's phone number
- **OTP Verification**: Verify OTP through admin interface
- **Dual Channel**: OTP sent via both SMS and email (if email exists)

### 4. User Interface
- **Interactive Controls**: Inline buttons for each verification action
- **Status Indicators**: Visual indicators showing verification status
- **Loading States**: Proper loading indicators during operations
- **Error Handling**: User-friendly error messages

## Backend Implementation

### API Endpoints

#### 1. Update Customer Verification Status
```
PATCH /lmd/api/v1/auth/admin/customers/:customerId/verification
Authorization: Bearer <admin_token>
Content-Type: application/json

Body:
{
  "isEmailVerified": boolean,    // Optional
  "isPhoneVerified": boolean     // Optional
}

Response:
{
  "success": true,
  "message": "Customer verification status updated successfully",
  "data": {
    "_id": "customer_id",
    "email": "customer@example.com",
    "phone": "+1234567890",
    "isEmailVerified": true,
    "isPhoneVerified": false,
    "emailVerifiedAt": "2024-01-20T10:30:00Z",
    "phoneVerifiedAt": null
  }
}
```

#### 2. Resend Verification Email
```
POST /lmd/api/v1/auth/admin/customers/:customerId/resend-verification-email
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "Verification email sent successfully",
  "data": {
    "customerId": "customer_id",
    "email": "customer@example.com",
    "verificationTokenExpires": "2024-01-21T10:30:00Z"
  }
}
```

#### 3. Send OTP for Phone Verification
```
POST /lmd/api/v1/auth/admin/customers/:customerId/send-otp
Authorization: Bearer <admin_token>

Response:
{
  "success": true,
  "message": "OTP sent successfully",
  "data": {
    "customerId": "customer_id",
    "phone": "+1234567890",
    "email": "customer@example.com",
    "otpExpiry": "2024-01-20T10:40:00Z",
    "smsSent": true,
    "emailSent": true
  }
}
```

#### 4. Verify OTP
```
POST /lmd/api/v1/auth/admin/customers/:customerId/verify-otp
Authorization: Bearer <admin_token>
Content-Type: application/json

Body:
{
  "otp": "123456"
}

Response:
{
  "success": true,
  "message": "Phone verification completed successfully",
  "data": {
    "customerId": "customer_id",
    "phone": "+1234567890",
    "isPhoneVerified": true,
    "phoneVerifiedAt": "2024-01-20T10:35:00Z"
  }
}
```

### Controller Functions

#### 1. updateCustomerVerificationStatus
- Updates customer verification status
- Sets verification timestamps when marking as verified
- Validates customer existence
- Returns updated verification data

#### 2. adminResendVerificationEmail
- Generates new verification token
- Updates customer with new token and expiry
- Sends verification email
- Validates email existence and verification status

#### 3. adminSendOTP
- Generates 6-digit OTP
- Sets 10-minute expiry
- Sends OTP via SMS and email
- Validates phone existence and verification status

#### 4. adminVerifyOTP
- Validates OTP format and expiry
- Verifies OTP against stored value
- Marks phone as verified
- Clears OTP data after successful verification

## Frontend Implementation

### State Management

```typescript
// Verification-related state
const [showVerificationModal, setShowVerificationModal] = useState(false);
const [showOTPModal, setShowOTPModal] = useState(false);
const [otpInput, setOtpInput] = useState('');
const [verificationLoading, setVerificationLoading] = useState(false);
const [otpLoading, setOtpLoading] = useState(false);
```

### Verification Controls UI

#### Email Verification Row
```jsx
<div className="flex items-center space-x-2">
  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
    customer.isEmailVerified
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800'
  }`}>
    Email
  </span>
  <button
    onClick={() => handleUpdateVerificationStatus(
      customer._id, 
      !customer.isEmailVerified, 
      undefined
    )}
    disabled={verificationLoading}
    className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
  >
    {customer.isEmailVerified ? 'Unverify' : 'Verify'}
  </button>
  {!customer.isEmailVerified && customer.email && (
    <button
      onClick={() => handleResendVerificationEmail(customer._id)}
      disabled={verificationLoading}
      className="text-xs px-2 py-1 bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
    >
      Resend
    </button>
  )}
</div>
```

#### Phone Verification Row
```jsx
<div className="flex items-center space-x-2">
  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
    customer.isPhoneVerified
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800'
  }`}>
    Phone
  </span>
  <button
    onClick={() => handleUpdateVerificationStatus(
      customer._id, 
      undefined, 
      !customer.isPhoneVerified
    )}
    disabled={verificationLoading}
    className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
  >
    {customer.isPhoneVerified ? 'Unverify' : 'Verify'}
  </button>
  {!customer.isPhoneVerified && customer.phone && (
    <button
      onClick={() => handleSendOTP(customer._id)}
      disabled={otpLoading}
      className="text-xs px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
    >
      Send OTP
    </button>
  )}
</div>
```

### OTP Verification Modal

```jsx
{showOTPModal && selectedCustomer && (
  <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 text-black">
    <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
      <div className="mt-3">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Verify OTP</h3>
        <p className="text-sm text-gray-700 mb-4">
          Enter the OTP sent to {selectedCustomer.phone} to verify phone number.
        </p>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700">OTP</label>
            <input
              type="text"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 6-digit OTP"
              maxLength={6}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="mt-6 flex justify-end space-x-2">
          <button
            onClick={() => {
              setShowOTPModal(false);
              setOtpInput('');
              setSelectedCustomer(null);
            }}
            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
          >
            Cancel
          </button>
          <button
            onClick={handleVerifyOTP}
            disabled={otpLoading || !otpInput.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {otpLoading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </div>
      </div>
    </div>
  </div>
)}
```

## Usage Guide

### For Administrators

#### 1. Updating Verification Status
1. Navigate to the Customers page in the admin dashboard
2. Locate the customer in the table
3. In the "Verified" column, find the Email or Phone row
4. Click the "Verify" or "Unverify" button to toggle status
5. The status will update immediately

#### 2. Resending Verification Email
1. Find a customer with unverified email (red "Email" badge)
2. Click the "Resend" button next to the email verification
3. A new verification email will be sent to the customer
4. The customer can use the new link to verify their email

#### 3. Phone Verification via OTP
1. Find a customer with unverified phone (red "Phone" badge)
2. Click the "Send OTP" button
3. OTP will be sent to the customer's phone and email
4. Click "Send OTP" again to open the verification modal
5. Enter the 6-digit OTP in the modal
6. Click "Verify OTP" to complete phone verification

### Button States and Colors

- **Blue Button**: Verify/Unverify status
- **Orange Button**: Resend verification email
- **Purple Button**: Send OTP
- **Green Badge**: Verified status
- **Red Badge**: Unverified status
- **Disabled State**: Operation in progress

## Security Considerations

### Admin Authorization
- All endpoints require admin authentication
- JWT token validation on every request
- Role-based access control (ADMIN role only)

### Data Validation
- Customer existence validation
- Email/phone format validation
- OTP expiry validation
- Input sanitization

### Rate Limiting
- OTP generation rate limiting
- Email sending rate limiting
- API endpoint rate limiting

## Error Handling

### Common Error Scenarios

1. **Customer Not Found**
   - Error: 404 - Customer not found
   - Action: Verify customer ID and try again

2. **Email Already Verified**
   - Error: 400 - Email is already verified
   - Action: No action needed, status is already correct

3. **Phone Already Verified**
   - Error: 400 - Phone is already verified
   - Action: No action needed, status is already correct

4. **Invalid OTP**
   - Error: 400 - Invalid OTP
   - Action: Request new OTP and try again

5. **OTP Expired**
   - Error: 400 - OTP has expired
   - Action: Request new OTP

6. **No Email/Phone**
   - Error: 400 - Customer does not have email/phone
   - Action: Update customer profile first

### User Feedback
- Success messages for completed operations
- Error messages with specific details
- Loading states during operations
- Disabled buttons during processing

## Integration Points

### Email Service
- Uses existing `sendVerificationEmail` function
- Integrates with SMTP configuration
- Supports HTML email templates

### SMS Service
- Uses existing `sendOtp` function
- Integrates with MSG91 API
- Supports international phone numbers

### Database
- Updates Customer model verification fields
- Maintains verification timestamps
- Handles OTP storage and cleanup

## Future Enhancements

### Potential Improvements
1. **Bulk Operations**: Verify multiple customers at once
2. **Verification History**: Track verification changes over time
3. **Custom OTP Templates**: Branded SMS/email templates
4. **Verification Analytics**: Track verification success rates
5. **Auto-verification**: Automatic verification based on certain criteria
6. **Verification Reminders**: Automated reminders for unverified customers

### Technical Improvements
1. **WebSocket Integration**: Real-time status updates
2. **Caching**: Cache verification status for better performance
3. **Audit Logging**: Detailed logs of verification changes
4. **API Rate Limiting**: More sophisticated rate limiting
5. **Multi-language Support**: Internationalization for error messages

## Troubleshooting

### Common Issues

1. **OTP Not Received**
   - Check phone number format
   - Verify SMS service configuration
   - Check email spam folder

2. **Verification Email Not Sent**
   - Check SMTP configuration
   - Verify email address format
   - Check email service logs

3. **Status Not Updating**
   - Refresh the page
   - Check network connectivity
   - Verify admin permissions

4. **Modal Not Opening**
   - Check browser console for errors
   - Verify customer selection
   - Check JavaScript errors

### Debug Steps
1. Check browser developer tools
2. Verify API endpoint responses
3. Check server logs for errors
4. Validate customer data in database
5. Test with different customer accounts

## API Documentation

### Request Headers
```
Authorization: Bearer <admin_jwt_token>
Content-Type: application/json
```

### Response Format
```json
{
  "success": boolean,
  "message": "string",
  "data": object,
  "error": "string" // Only present on errors
}
```

### Error Codes
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (invalid token)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found (customer not found)
- `500`: Internal Server Error

This comprehensive verification management system provides administrators with full control over customer verification status while maintaining security and providing a user-friendly interface. 