// const { SSMClient, GetParameterCommand } = require("@aws-sdk/client-ssm");

const AWS = require("@aws-sdk/client-ssm");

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
