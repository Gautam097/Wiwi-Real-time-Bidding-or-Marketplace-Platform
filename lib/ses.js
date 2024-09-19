const { SESClient, SendEmailCommand } = require("@aws-sdk/client-ses");
const { getSSMParameter } = require("../utils/secretManager");

const ConfigureSES = async () => {
    const SES_ACCESS_KEY = await getSSMParameter("wiwi-SES_ACCESS_KEY");
    const SES_SECRET_KEY = await getSSMParameter("wiwi-SES_SECRET_KEY");
    const SES_REGION = await getSSMParameter("wiwi-SES_REGION");


    return new SESClient({
        region: SES_REGION,
        credentials: {
            accessKeyId: SES_ACCESS_KEY,
            secretAccessKey: SES_SECRET_KEY,
        }
    });
}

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
                Source: await getSSMParameter("wiwi-SES_SOURCE"),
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

            console.log("Send Email params console in ses lib =========>>>>>", sendEmailParams);

            const sendEmailCommand = new SendEmailCommand(sendEmailParams);
            var client = await ConfigureSES();

            console.log("our client which is configured in ses lib =======>>>>>", client);
            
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