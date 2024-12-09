const admin = require('firebase-admin');
const logger = require('../config/logger');
var serviceAccount = require('../config/firebase');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

// const sendNotification = async (fcmTokens, title, message, data = {}) => {
//     console.log("send notification fcmTokens", fcmTokens);
//     console.log("send notification Title", title);
//     console.log("send notification data", data);

//     try {
//         // Ensure fcmTokens is an array
//         //   if (!Array.isArray(fcmTokens)) {
//         //     fcmTokens = [fcmTokens];
//         // }

//         const notificationData = [];
//         fcmTokens.forEach(token => {
//             if (token !== "" && token !== "null") {
//                 notificationData.push({
//                     notification: {
//                         title: title,
//                         body: message,
//                     },
//                     android: {
//                         priority: 'high',
//                         notification: {
//                             sound: 'default',
//                         },
//                     },
//                     token: token,
//                     data: data
//                 });
//             }
//         });

//         if (notificationData.length) {
//             admin.messaging().sendEach(notificationData)
//                 .then(response => {
//                     logger.info({ apiModule: "Firebase", apiHandler: "SendNotification" }, `${response.successCount} messages were sent.`);
//                     logger.info({ apiModule: "Firebase", apiHandler: "SendNotification" }, `${response.failureCount} messages were failed.`);
//                 })
//                 .catch(error => {
//                     logger.error({ apiModule: "Firebase", apiHandler: "SendNotification" }, error);
//                 });
//         }
//     } catch (error) {
//         logger.error({
//             apiModule: "Firebase",
//             apiHandler: "SendNotification"
//         }, "Firebase SendNotification error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
//     }
// }

const sendNotification = async (fcmToken, title, message, data = {}) => {
    console.log("send notification fcmToken", fcmToken);
    console.log("send notification Title", title);
    console.log("send notification data", data);

    try {
        // Ensure the token is valid
        if (fcmToken && fcmToken !== "" && fcmToken !== "null") {
            // Convert data values to strings
            const stringifiedData = {};
            for (const key in data) {
                stringifiedData[key] = typeof data[key] === "string" ? data[key] : JSON.stringify(data[key]);
            }

            const notificationData = {
                notification: {
                    title: title,
                    body: message,
                },
                android: {
                    priority: 'high',
                    notification: {
                        sound: 'default',
                    },
                },
                token: fcmToken,
                data: stringifiedData, // Use stringified data here
            };

            // Send notification
            await admin.messaging().send(notificationData)
                .then(response => {
                    logger.info({ apiModule: "Firebase", apiHandler: "SendNotification" }, "Message sent successfully:", response);
                })
                .catch(error => {
                    logger.error({ apiModule: "Firebase", apiHandler: "SendNotification" }, "Error sending notification:", error);
                });
        } else {
            logger.warn({ apiModule: "Firebase", apiHandler: "SendNotification" }, "Invalid or missing FCM token.");
        }
    } catch (error) {
        logger.error({
            apiModule: "Firebase",
            apiHandler: "SendNotification"
        }, "Firebase SendNotification error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
    }
};

const sendNotificationToAll = async (fcmTokens, title, message) => {
    console.log("send notification fcmTokens", fcmTokens);
    console.log("send notification Title", title);

    try {
        const notificationData = [];
        fcmTokens.forEach(token => {
            if (token !== "" && token !== "null") {
                notificationData.push({
                    notification: {
                        title: title,
                        body: message,
                    },
                    android: {
                        priority: 'high',
                        notification: {
                            sound: 'default',
                        },
                    },
                    token: token,
                });
            }
        });
        const response = await admin.messaging().sendEach(notificationData);
        return response;
    } catch (error) {
        logger.error({
            apiModule: "Firebase",
            apiHandler: "sendNotificationToAll"
        }, "Firebase sendNotificationToAll error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
    }
}

// const sendChatNotification = async (token, message, userId, senderId) => {
//     const payload = {
//         notification: {
//             title: 'New Chat Message',
//             body: message,
//         },
//     };

//     try {
//         // Send the notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent chat message');

//         // Save the notification in the database
//         const notification = await Notification.createOne({
//             user: userId,
//             title: 'New Chat Message',
//             message,
//             type: 'message',
//             sender: senderId,
//         });

//         console.log('Notification saved in the database', notification);
//     } catch (error) {
//         console.error('Error sending chat message or saving notification:', error);
//     }
// };

// const sendBidAcceptedNotification = async (token, bidId, userId, senderId) => {
//     const payload = {
//         notification: {
//             title: 'Bid Accepted',
//             body: `Your bid on item ${bidId} has been accepted.`,
//         },
//     };

//     try {
//         // Send the notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent bid accepted message');

//         // Save the notification in the database
//         const notification = await Notification.createOne({
//             user: userId,
//             title: 'Bid Accepted',
//             message: `Your bid on item ${bidId} has been accepted.`,
//             type: 'bid',
//             sender: senderId,
//         });

//         console.log('Notification saved in the database', notification);
//     } catch (error) {
//         console.error('Error sending bid accepted message or saving notification:', error);
//     }
// };

// const sendPaymentNotification = async (token, orderId, amount, userId) => {
//     const payload = {
//         notification: {
//             title: 'Payment Received',
//             body: `Payment of ${amount} for order ${orderId} received.`,
//         },
//     };

//     try {
//         // Send the notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent payment message');

//         // Save the notification in the database
//         const notification = await Notification.createOne({
//             user: userId,
//             title: 'Payment Received',
//             message: `Payment of ${amount} for order ${orderId} received.`,
//             type: 'product',
//         });

//         console.log('Notification saved in the database', notification);
//     } catch (error) {
//         console.error('Error sending payment message or saving notification:', error);
//     }
// };

// const sendBidReceivedNotification = async (token, bidId, product, bidAmount, buyerId, sellerId) => {
//     const payload = {
//         notification: {
//             title: 'New Bid Received',
//             body: `A new bid of ${bidAmount} has been placed on your product.`,
//         },
//     };

//     try {
//         // Send the push notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent bid received message');

//         // Save the notification in the database
//         const notification = await Notification.create({
//             user: buyerId,
//             title: 'New Bid Received',
//             message: `A new bid of ${bidAmount} has been placed on your product.`,
//             type: 'bid',
//             sender: sellerId,
//             product: product._id,
//         });

//         console.log("Notification saved of sendBidReceivedNotification ===>>>>:", notification);
//     } catch (error) {
//         console.error('Error sending bid received message or saving notification:', error);
//     }
// };

// const sendBidRejectedNotification = async (token, bidId, userId, senderId) => {
//     const payload = {
//         notification: {
//             title: 'Bid Rejected',
//             body: `Your bid on item ${bidId} has been rejected.`,
//         },
//     };

//     try {
//         // Send the notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent bid rejected message');

//         // Save the notification in the database
//         const notification = await Notification.create({
//             user: userId,
//             title: 'Bid Rejected',
//             message: `Your bid on item ${bidId} has been rejected.`,
//             type: 'bid',
//             sender: senderId,
//         });

//         console.log('Notification saved in the database', notification);
//     } catch (error) {
//         console.error('Error sending bid rejected message or saving notification:', error);
//     }
// };

// const sendBidCancelledNotification = async (token, productName, userId, senderId) => {
//     const payload = {
//         notification: {
//             title: 'Bid Cancelled',
//             body: `Bid on item ${productName} has been cancelled by seller.`,
//         },
//     };

//     try {
//         // Send the notification
//         await admin.messaging().sendToDevice(token, payload);
//         console.log('Successfully sent bid cancelled message');

//         // Save the notification in the database
//         const notification = await Notification.create({
//             user: userId,
//             title: 'Bid Cancelled',
//             message: `Bid on item ${productName} has been cancelled by Seller.`,
//             type: 'bid',
//             sender: senderId,
//         });

//         console.log('Notification saved in the database', notification);
//     } catch (error) {
//         console.error('Error sending bid rejected message or saving notification:', error);
//     }
// };

module.exports = { sendNotification, sendNotificationToAll }