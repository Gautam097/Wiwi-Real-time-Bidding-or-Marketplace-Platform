const mailchimp = require("@mailchimp/mailchimp_marketing");
const settingService = require('../modules/settings/services/setting');
const config = require('../config/config');
const utils = require('../utils/globals');

// const mailChimpConfig = async () => {

//     const apiKey = config.MailChimpKeys.ApiKey;
//     const server = config.MailChimpKeys.Server;

//     mailchimp.setConfig({
//         apiKey: apiKey,// Add a Subscriber to MailChimp
// const addUserToMailChimp = async (email) => {
//     try {

//         const client = await mailChimpConfig();
//         const listId = config.MailChimpKeys.List_Id; // set up this key in your .env file
//         const response = await client.lists.addListMember(listId, {
//             email_address: email,
//             status: "subscribed",
//         });

//         console.log(`Successfully added email: ${email} to Mailchimp list.`);
//         return response;
//     } catch (error) {
//         console.error(`Error adding email to Mailchimp: ${error}`);
//         throw error;
//     }
// };
//         server: server,
//     });

//     return mailchimp;
// };

const mailChimpConfig = async () => {
    try {
        const setting = await settingService.findOnebyMailChimp({});
        // console.log("Settings are ==============>>", setting);

        // Default to using config keys
        let apiKey = config.MailChimpKeys.ApiKey;
        let server = config.MailChimpKeys.Server;

        // If settings are found, override the config keys with setting keys
        if (setting && setting.MailChimpKeys) {
            const settingApiKey = setting.MailChimpKeys.ApiKey;
            const settingServer = setting.MailChimpKeys.Server;

            // console.log("setting Api Key and setting server key ", settingApiKey, settingServer);

            apiKey = settingApiKey || apiKey;
            server = settingServer || server;
        }

        mailchimp.setConfig({
            apiKey: apiKey,
            server: server,
        });

        return mailchimp;
    } catch (error) {
        console.error("Error configuring Mailchimp:", error);
        throw error;
    }
};

// Add a Subscriber to MailChimp
// const addUserToMailChimp = async (email) => {
//     try {

//         const client = await mailChimpConfig();
//         const listId = config.MailChimpKeys.List_Id; // set up this key in your .env file
//         const response = await client.lists.addListMember(listId, {
//             email_address: email,
//             status: "subscribed",
//         });

//         console.log(`Successfully added email: ${email} to Mailchimp list.`);
//         return response;
//     } catch (error) {
//         console.error(`Error adding email to Mailchimp: ${error}`);
//         throw error;
//     }
// };

const addUserToMailChimp = async (email) => {
    try {
        // Fetch the settings from the database
        const setting = await settingService.findOnebyMailChimp({});

        // Default to using the List_Id from config
        let listId = config.MailChimpKeys.List_Id;

        // If settings exist, override the List_Id with the one from the settings
        if (setting && setting.MailChimpKeys && setting.MailChimpKeys.List_Id) {
            listId = setting.MailChimpKeys.List_Id;
        }

        // Configure Mailchimp client
        const client = await mailChimpConfig();

        // Add the user to the Mailchimp list
        const response = await client.lists.addListMember(listId, {
            email_address: email,
            status: "subscribed",
        });

        console.log(`Successfully added email: ${email} to Mailchimp list.`);
        return response;
    } catch (error) {
        console.error(`Error adding email to Mailchimp: ${error}`);
        throw error;
    }
};

const setOrUpdateListId = async () => {
    try {
        // Get the Mailchimp client configuration
        const client = await mailChimpConfig();
        if (!client) {
            throw new Error("Mailchimp client not initialized");
        }

        // Fetch all lists from Mailchimp
        const response = await client.lists.getAllLists();
        console.log("Mailchimp lists response:", response);
        const { lists } = response;

        if (lists && lists.length > 0) {
            // Get the ID of the first list
            const listId = lists[0].id;

            // Update the Setting model with the new listId
            const updatedSetting = await settingService.findAndUpdate({}, {
                $set: { "MailChimpKeys.List_Id": listId }
            });

            if (!updatedSetting) {
                throw new Error("Failed to update list_id in Setting model");
            }

            console.log("Successfully updated list_id in Setting model:", listId);
            return updatedSetting;
        } else {
            throw new Error("No lists found in Mailchimp account");
        }
    } catch (error) {
        console.error("Error updating list_id in Setting model:", error);
        throw error;
    }
};

module.exports = {
    addUserToMailChimp,
    setOrUpdateListId,
}
