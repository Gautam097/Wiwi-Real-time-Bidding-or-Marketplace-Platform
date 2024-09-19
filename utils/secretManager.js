const { SSMClient, GetParameterCommand } = require('@aws-sdk/client-ssm'); // Import the SSM client

// Create an SSM client instance
const client = new SSMClient({ region: 'us-east-2' }); // Replace with your region

module.exports.getSSMParameter = async (parameterName) => {
    const params = {
        Name: parameterName,
        WithDecryption: true // Set to true if the parameter is encrypted
    };

    try {
        const command = new GetParameterCommand(params); // Create the command
        const data = await client.send(command); // Send the command using the client
        console.log('Parameter Value:', data.Parameter.Value);
        return data.Parameter.Value;
    } catch (err) {
        console.error('Error getting SSM parameter:', err);
    }
};
