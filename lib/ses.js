const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");

var client = new SESClient({
    region: env.SES_REGION,
    credentials: {
        accessKeyId: env.SES_ACCESS_KEY,
        secretAccessKey: env.SES_SECRET_KEY,
    }
});

module.exports.sendEmailBoth = async (to, subject, textMessage, htmlMessage = null) => {
    return new Promise(async (resolve, reject) => {
        try {
            let messageBody;
            if (htmlMessage) {
                messageBody = {
                    Html: {
                        Data: htmlMessage,
                    },
                };
            } else {
                messageBody = {
                    Text: {
                        Data: textMessage,
                    },
                };
            }

            const sendEmailParams = {
                Source: env.SES_SOURCE,
                Destination: {
                    ToAddresses: [to],
                },
                Message: {
                    Body: messageBody,
                    Subject: {
                        Data: subject,
                    },
                },
            };

            const sendEmailCommand = new SendEmailCommand(sendEmailParams);

            client.send(sendEmailCommand)
                .then((data) => {
                    console.log("Email sent successfully: ", data.MessageId);
                    resolve(data);
                })
                .catch((error) => {
                    console.error("Error sending email: ", error);
                    reject(error);
                });
        } catch (err) {
            console.error("Error in sendEmail function: ", err);
            reject(err);
        }
    });
};