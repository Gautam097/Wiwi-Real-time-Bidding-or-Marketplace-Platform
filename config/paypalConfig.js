const checkoutNodeJssdk = require('@paypal/checkout-server-sdk');
const config = require('./config');
const SettingService = require('../modules/settings/services/setting');

const getPaypalCredentials = async () => {
  const settings = await SettingService.findOne();

  let clientId, clientSecret;

  if (settings && settings.Payment_Settings) {
    if (settings.Payment_Settings.Payment_Mode === 'Sandbox') {
      clientId = settings.Payment_Settings.Sandbox.Client_Id || config.PAYMENTCONFIG.SANDBOX.Client_Id;
      clientSecret = settings.Payment_Settings.Sandbox.Client_Secret || config.PAYMENTCONFIG.SANDBOX.Client_Secret;
    } else if (settings.Payment_Settings.Payment_Mode === 'Live') {
      clientId = settings.Payment_Settings.Live.Client_Id || config.PAYMENTCONFIG.LIVE.Client_Id;
      clientSecret = settings.Payment_Settings.Live.Client_Secret || config.PAYMENTCONFIG.LIVE.Client_Secret;
    }
  } else {
    if (config.env === 'production') {
      clientId = config.PAYMENTCONFIG.LIVE.Client_Id;
      clientSecret = config.PAYMENTCONFIG.LIVE.Client_Secret;
    } else {
      clientId = config.PAYMENTCONFIG.SANDBOX.Client_Id;
      clientSecret = config.PAYMENTCONFIG.SANDBOX.Client_Secret;
    }
  }

  return { clientId, clientSecret };
};

const setupPaypalClient = async () => {
  const { clientId, clientSecret } = await getPaypalCredentials();

  let environment = new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);
  if (config.env === 'production') {
    environment = new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret);
  }
  let client = new checkoutNodeJssdk.core.PayPalHttpClient(environment);

  return client;
};

module.exports = { setupPaypalClient };
