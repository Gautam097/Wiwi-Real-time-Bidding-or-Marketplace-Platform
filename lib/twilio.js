const twilio = require('twilio');

var credentials = {
    AccountSid: env.ACCOUNTSID,
    AuthToken: env.AUTHTOKEN,
    TwilioFrom: env.TWILIOPHONENUMBER,
}

// console.log("our starting credential from env dev json", credentials);

module.exports.sendTwilioMessage = async (phoneNumber, countryCode, message) => {

    // console.log("------sendTwilioMessage---------->>>>", credentials, phoneNumber, message);

    const client = new twilio(credentials.AccountSid, credentials.AuthToken);
    try {
        const response = await client.messages.create({
            from: credentials.TwilioFrom,
            to: "+" + countryCode + phoneNumber,
            body: message,
        });

        // console.log('Twilio message sent successfully', response);

        return { status: true, data: response };
        
    } catch (error) {

        console.error('Error sending Twilio message:', error.message);
        return { status: false, error: error.message };
    }
};
