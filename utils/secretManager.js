// const { SSMClient, GetParameterCommand } = require("@aws-sdk/client-ssm");

// module.exports.getSSMParameter = async (parameterName) => {
//     let ssmClientData = {};

//     // Use environment variable for region, fallback to 'us-east-2'
//     ssmClientData.region = env.SES_REGION || "us-east-2";

//     console.log("our env ses region are ====>>>>", env.SES_REGION);

//     // Check if credentials are set (for local dev), otherwise rely on server's IAM role
//     console.log("our env Access key and secret key ======>>>>",SES_ACCESS_KEY,"+",SES_SECRET_KEY);

//     if (env.SES_ACCESS_KEY && env.SES_SECRET_KEY) {

//         ssmClientData.credentials = {
//             accessKeyId: env.SES_ACCESS_KEY,
//             secretAccessKey: env.SES_SECRET_KEY
//         };

//         console.log("ssm data ===========>>>>", ssmClientData);
//     }

//     const ssm = new SSMClient(ssmClientData);
//     const params = {
//         Name: parameterName,
//         WithDecryption: true
//     };
//     try {
//         const command = new GetParameterCommand(params);
//         console.log("command", command)

//         const response = await ssm.send(command);
//         return response?.Parameter?.Value;
//     } catch (err) {
//         // Handle error
//         console.error('Error getting SSM parameter:', err);
//         return null;
//     }
// }

const AWS = require('aws-sdk');

// No need to manually configure credentials; the SDK will use the role's credentials
const ssm = new AWS.SSM({ region: 'us-east-2' }); // Replace with your region

module.exports.getSSMParameter = async (parameterName) => {
    const params = {
        Name: parameterName,
        WithDecryption: true // Set to true if the parameter is encrypted
    };

    try {
        const data = await ssm.getParameter(params).promise();
        console.log('Parameter Value:', data.Parameter.Value);
        return data.Parameter.Value;
    } catch (err) {
        console.error('Error getting SSM parameter:', err);
    }
}
