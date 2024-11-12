const admin = require('./firbaseIndex');
const Notification = require('./notification');

const sendChatNotification = async (token, message, userId, senderId) => {
    const payload = {
        notification: {
            title: 'New Chat Message',
            body: message,
        },
    };

    try {
        // Send the notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent chat message');

        // Save the notification in the database
        const notification = await Notification.createOne({
            user: userId,
            title: 'New Chat Message',
            message,
            type: 'message',
            sender: senderId,
        });

        console.log('Notification saved in the database', notification);
    } catch (error) {
        console.error('Error sending chat message or saving notification:', error);
    }
};

const sendBidAcceptedNotification = async (token, bidId, userId, senderId) => {
    const payload = {
        notification: {
            title: 'Bid Accepted',
            body: `Your bid on item ${bidId} has been accepted.`,
        },
    };

    try {
        // Send the notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent bid accepted message');

        // Save the notification in the database
        const notification = await Notification.createOne({
            user: userId,
            title: 'Bid Accepted',
            message: `Your bid on item ${bidId} has been accepted.`,
            type: 'bid',
            sender: senderId,
        });

        console.log('Notification saved in the database', notification);
    } catch (error) {
        console.error('Error sending bid accepted message or saving notification:', error);
    }
};

const sendPaymentNotification = async (token, orderId, amount, userId) => {
    const payload = {
        notification: {
            title: 'Payment Received',
            body: `Payment of ${amount} for order ${orderId} received.`,
        },
    };

    try {
        // Send the notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent payment message');

        // Save the notification in the database
        const notification = await Notification.createOne({
            user: userId,
            title: 'Payment Received',
            message: `Payment of ${amount} for order ${orderId} received.`,
            type: 'product',
        });

        console.log('Notification saved in the database', notification);
    } catch (error) {
        console.error('Error sending payment message or saving notification:', error);
    }
};

const sendBidReceivedNotification = async (token, bidId, product, bidAmount, buyerId, sellerId) => {
    const payload = {
        notification: {
            title: 'New Bid Received',
            body: `A new bid of ${bidAmount} has been placed on your product.`,
        },
    };

    try {
        // Send the push notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent bid received message');

        // Save the notification in the database
        const notification = await Notification.create({
            user: buyerId,
            title: 'New Bid Received',
            message: `A new bid of ${bidAmount} has been placed on your product.`,
            type: 'bid',
            sender: sellerId,
            product: product._id,
        });

        console.log("Notification saved of sendBidReceivedNotification ===>>>>:", notification);
    } catch (error) {
        console.error('Error sending bid received message or saving notification:', error);
    }
};

const sendBidRejectedNotification = async (token, bidId, userId, senderId) => {
    const payload = {
        notification: {
            title: 'Bid Rejected',
            body: `Your bid on item ${bidId} has been rejected.`,
        },
    };

    try {
        // Send the notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent bid rejected message');

        // Save the notification in the database
        const notification = await Notification.create({
            user: userId,
            title: 'Bid Rejected',
            message: `Your bid on item ${bidId} has been rejected.`,
            type: 'bid',
            sender: senderId,
        });

        console.log('Notification saved in the database', notification);
    } catch (error) {
        console.error('Error sending bid rejected message or saving notification:', error);
    }
};

const sendBidCancelledNotification = async (token, productName, userId, senderId) => {
    const payload = {
        notification: {
            title: 'Bid Cancelled',
            body: `Bid on item ${productName} has been cancelled by seller.`,
        },
    };

    try {
        // Send the notification
        await admin.messaging().sendToDevice(token, payload);
        console.log('Successfully sent bid cancelled message');

        // Save the notification in the database
        const notification = await Notification.create({
            user: userId,
            title: 'Bid Cancelled',
            message: `Bid on item ${productName} has been cancelled by Seller.`,
            type: 'bid',
            sender: senderId,
        });

        console.log('Notification saved in the database', notification);
    } catch (error) {
        console.error('Error sending bid rejected message or saving notification:', error);
    }
};

module.exports = {
    sendChatNotification,
    sendBidAcceptedNotification,
    sendPaymentNotification,
    sendBidReceivedNotification,
    sendBidRejectedNotification,
    sendBidCancelledNotification
};
