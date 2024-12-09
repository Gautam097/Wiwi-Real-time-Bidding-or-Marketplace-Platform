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
        // Handle single string token or array of tokens
        const tokens = Array.isArray(fcmTokens) ? fcmTokens : [fcmTokens];

        tokens.forEach(token => {
            if (token && token !== "" && token !== "null") {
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

        if (notificationData.length) {
            const response = await admin.messaging().sendEach(notificationData);
            return response;
        } else {
            console.warn("No valid tokens provided for notification.");
        }
    } catch (error) {
        logger.error({
            apiModule: "Firebase",
            apiHandler: "sendNotificationToAll"
        }, "Firebase sendNotificationToAll error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
    }
};

module.exports = { sendNotification, sendNotificationToAll }