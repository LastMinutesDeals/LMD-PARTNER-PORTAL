import { notificationService } from '@/services/notificationService';

// Utility functions to trigger notifications for various system events

export const triggerOrderNotification = async (orderData: any) => {
  try {
    await notificationService.createNotification({
      title: 'New Order Received',
      message: `New order #${orderData.orderNumber} received from ${orderData.customerName}`,
      type: 'info',
      priority: 'medium',
      recipient_type: 'admin',
      action_url: `/orders/${orderData._id}`,
      action_text: 'View Order',
      metadata: {
        orderId: orderData._id,
        orderNumber: orderData.orderNumber,
        customerId: orderData.customerId,
      },
    });
  } catch (error) {
    console.error('Failed to trigger order notification:', error);
  }
};

export const triggerPayoutNotification = async (payoutData: any) => {
  try {
    await notificationService.createNotification({
      title: 'Payout Request',
      message: `${payoutData.vendorName} has requested a payout of ₹${payoutData.amount}`,
      type: 'warning',
      priority: 'high',
      recipient_type: 'admin',
      action_url: `/payouts`,
      action_text: 'Review Payout',
      metadata: {
        payoutId: payoutData._id,
        vendorId: payoutData.vendorId,
        amount: payoutData.amount,
      },
    });
  } catch (error) {
    console.error('Failed to trigger payout notification:', error);
  }
};

export const triggerProductApprovalNotification = async (productData: any) => {
  try {
    await notificationService.createNotification({
      title: 'Product Pending Approval',
      message: `Product "${productData.name}" from ${productData.vendorName} is pending approval`,
      type: 'warning',
      priority: 'medium',
      recipient_type: 'admin',
      action_url: `/products/${productData._id}`,
      action_text: 'Review Product',
      metadata: {
        productId: productData._id,
        vendorId: productData.vendorId,
        productName: productData.name,
      },
    });
  } catch (error) {
    console.error('Failed to trigger product approval notification:', error);
  }
};

export const triggerSystemMaintenanceNotification = async (maintenanceData: any) => {
  try {
    await notificationService.createNotification({
      title: 'System Maintenance',
      message: `Scheduled maintenance: ${maintenanceData.description}`,
      type: 'system',
      priority: 'high',
      recipient_type: 'all',
      expires_at: maintenanceData.endTime,
      metadata: {
        maintenanceId: maintenanceData._id,
        startTime: maintenanceData.startTime,
        endTime: maintenanceData.endTime,
      },
    });
  } catch (error) {
    console.error('Failed to trigger system maintenance notification:', error);
  }
};

export const triggerLowStockNotification = async (productData: any) => {
  try {
    await notificationService.createNotification({
      title: 'Low Stock Alert',
      message: `Product "${productData.name}" is running low on stock (${productData.stockQuantity} remaining)`,
      type: 'warning',
      priority: 'medium',
      recipient_type: 'admin',
      action_url: `/products/${productData._id}`,
      action_text: 'Update Stock',
      metadata: {
        productId: productData._id,
        productName: productData.name,
        currentStock: productData.stockQuantity,
      },
    });
  } catch (error) {
    console.error('Failed to trigger low stock notification:', error);
  }
};

export const triggerCustomerSupportNotification = async (supportData: any) => {
  try {
    await notificationService.createNotification({
      title: 'Customer Support Request',
      message: `New support request from ${supportData.customerName}: ${supportData.subject}`,
      type: 'info',
      priority: 'medium',
      recipient_type: 'admin',
      action_url: `/support/${supportData._id}`,
      action_text: 'View Request',
      metadata: {
        supportId: supportData._id,
        customerId: supportData.customerId,
        priority: supportData.priority,
      },
    });
  } catch (error) {
    console.error('Failed to trigger customer support notification:', error);
  }
};
