# Email + Notification System

This system allows you to send both emails via Brevo and in-app notifications to recipients.

## Features

### 📧 **Email + Notification Tab**
- Send both email and in-app notification simultaneously
- Email sent via Brevo integration
- In-app notification appears in recipient's notification panel

### 🔔 **Notification Only Tab**
- Send in-app notification only
- No email sent

## How to Use

### 1. **Access the System**
- Go to `http://localhost:3000/notifications`
- You'll see a tabbed interface with two options

### 2. **Email + Notification Tab**
When you select the "Email + Notification" tab:

#### Required Fields:
- **Title**: Notification title (also auto-fills email subject)
- **Email Subject**: Subject line for the email
- **Notification Message**: Message that appears in the notification panel

#### Optional Fields:
- **Email Content**: Rich HTML content for the email (if empty, uses notification message)
- **Email Template**: Choose from Default, Promotional, Transactional, Newsletter, or System Alert
- **Recipient Type**: Admin, Seller, Customer, All Users, or Public
- **Recipient Selection**: Use the searchable dropdown to select specific recipients
- **Type**: Info, Success, Warning, Error, or System
- **Priority**: Low, Medium, High, or Urgent
- **Action URL & Text**: Optional call-to-action button
- **Expires At**: Optional expiration date

### 3. **Recipient Selection**
- **All Users**: Sends to all users of the selected type
- **Public**: Sends to all users
- **Specific Recipient**: Use the searchable dropdown to find and select specific users
  - Search by name, email, or store name
  - Real-time search with debouncing
  - Visual icons for different user types

### 4. **Email Templates**
Choose from predefined Brevo templates:
- **Default**: Standard email template
- **Promotional**: For marketing emails
- **Transactional**: For order confirmations, receipts
- **Newsletter**: For regular updates
- **System Alert**: For important system notifications

## Technical Details

### Backend Integration
The system expects these API endpoints:
- `POST /lmd/api/v1/email/send-with-notification` - Send email + notification
- `POST /lmd/api/v1/retail/notifications/admin/create` - Create notification only

### Email Service
- Uses Brevo (formerly Sendinblue) for email delivery
- Supports HTML content
- Template-based emails
- Delivery tracking

### Data Structure
```typescript
interface CreateNotificationRequest {
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error' | 'system';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  recipient_type: 'admin' | 'seller' | 'customer' | 'all' | 'public';
  recipient_id?: string;
  action_url?: string;
  action_text?: string;
  expires_at?: string;
  // Email specific fields
  send_email?: boolean;
  email_subject?: string;
  email_template?: string;
  email_content?: string;
}
```

## User Experience

### Visual Indicators
- **Bell Icon**: Notification only
- **Mail + Bell Icons**: Email + Notification
- **Color Coding**: 
  - Blue for notification-only
  - Green for email + notification
- **Loading States**: Clear feedback during sending
- **Success/Error Messages**: User-friendly feedback

### Searchable Recipients
- **Real-time Search**: Type to search through recipients
- **Visual Icons**: 
  - 👤 User icon for customers
  - 🏢 Building icon for sellers
  - 🛡️ Shield icon for admins
- **Clear Selection**: Easy to clear and reselect recipients

## Best Practices

1. **Email Subject**: Make it clear and actionable
2. **Email Content**: Use HTML for rich formatting
3. **Recipient Selection**: Be specific to avoid spam
4. **Template Selection**: Choose appropriate template for context
5. **Priority**: Use urgent only for critical messages
6. **Expiration**: Set expiration for time-sensitive notifications

## Troubleshooting

### Common Issues:
1. **Email not sent**: Check Brevo configuration and API keys
2. **Recipients not found**: Verify recipient type and search terms
3. **Template not working**: Ensure template exists in Brevo
4. **Notification not appearing**: Check recipient's notification settings

### Debug Information:
- Check browser console for API responses
- Verify recipient data in the searchable dropdown
- Confirm email template selection
