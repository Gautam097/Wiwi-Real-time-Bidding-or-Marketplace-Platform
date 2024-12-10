const { resolve } = require('path');
const Stripe = require('stripe');
// const userService = require('../modules/users/services/user');

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

module.exports.createCustomer = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const customer = await stripe.customers.create({
                email: data.email,
                name: data.name,
            });
            return resolve(customer);
        }
        catch (err) {
            console.error("Error in createCustomer: ", err);
            return reject(err);
        }
    });
}

module.exports.createSubscriptionCheckoutSession = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            let stripeData = {
                success_url: data.successUrl,
                cancel_url: data.returnUrl,
                line_items: [
                    {
                        price: data.stripePriceId,
                        quantity: 1,
                    },
                ],
                mode: 'subscription',
                metadata: {
                    paymentType: 'subscriptionPayment',// Pass the paymentType in metadata
                },
                customer_email: data.email,
                client_reference_id: data.userId?.toString(),
                subscription_data: {
                    trial_period_days: data.trialCount,
                    trial_settings: {
                        end_behavior: {
                            missing_payment_method: 'cancel'
                        }
                    }
                }
            }
            console.log("session stripe data --------->", stripeData);
            const session = await stripe.checkout.sessions.create(stripeData);
            return resolve(session);
        }
        catch (err) {
            console.error("Error in create Checkout Session: ", err);
            return reject(err);
        }
    });
}

module.exports.createOneTimePaymentSession = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {

            const session = await stripe.checkout.sessions.create({
                success_url: data.successUrl,
                cancel_url: data.returnUrl,
                payment_method_types: ['card'],
                // shipping_address_collection: {
                //     allowed_countries: ['US', 'CA', 'IN'], // Adjust based on your requirements
                // },
                line_items: [
                    {
                        price_data: {
                            currency: 'usd', // Change currency if needed
                            product_data: {
                                name: data.productName, // Name of the product
                                description: data.productDescription, // Optional product description
                            },
                            unit_amount: data.amount * 100, // Amount in cents
                        },
                        quantity: 1
                    },
                ],
                mode: 'payment', // Use 'payment' mode for one-time payments
                metadata: {
                    userAddressId: data.userAddressId, // Pass the userAddressId in metadata
                    paymentType: 'orderPayment',
                },
                customer_email: data.email,
                client_reference_id: data.userId?.toString(), // Optional: link to a user
            });

            return resolve(session);
        } catch (err) {
            console.error("Error in create One-Time Payment Session: ", err);
            return reject(err);
        }
    });
};


module.exports.retrieveCheckoutSession = async (sessionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const session = await stripe.checkout.sessions.retrieve(sessionId);
            return resolve(session);
        }
        catch (err) {
            console.error("Error in retrieve Checkout Session: ", err);
            return reject(err);
        }
    });
}

module.exports.cancelSubscription = async (subscriptionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const subscription = await stripe.subscriptions.cancel(subscriptionId);

            console.log("Cancel Subscription Data from Stripe 121 =========>>>", subscription);
            return resolve(subscription);
        }
        catch (err) {
            console.error("Error in cancel subscription: ", err);
            return reject(err);
        }
    });
}

module.exports.upgradeSubscription = async (subscriptionId, stripeSubscriptionId, stripePriceId) => {
    return new Promise(async (resolve, reject) => {
        try {
            console.log("upgrade subscription data ------->", subscriptionId, stripeSubscriptionId, stripePriceId);

            // Step 1: Retrieve the current subscription
            const subscription = await stripe.subscriptions.retrieve(subscriptionId);

            // Step 2: Find the first subscription item to update
            const subscriptionItemId = subscription.items.data[0].id; // Adjust if there are multiple items

            // Step 3: Update the subscription item with the new price ID
            const updatedSubscription = await stripe.subscriptions.update(subscriptionId, {
                items: [
                    {
                        id: subscriptionItemId, // Required to update an existing item
                        price: stripePriceId,   // New price ID
                    },
                ],
            });

            return resolve(updatedSubscription);
        } catch (err) {
            console.error("Error in upgrade subscription: ", err);
            return reject(err);
        }
    });
};

module.exports.getBillingPortal = async (subscriptionId) => {
    try {
        // Step 1: Retrieve the current subscription
        const subscription = await stripe.subscriptions.retrieve(subscriptionId);

        console.log("Customer ID from Subscription:", subscription.customer);
        const session = await stripe.billingPortal.sessions.create({
            customer: subscription.customer,
            return_url: 'https://example.com/account',
        });
        return session;
    } catch (error) {
        console.error("Error occurred in getBillingPortal:", error);
        throw error;
    }
};

module.exports.getSubscription = async (subscriptionId) => {
    return new Promise(async (resolve, reject) => {
        try {
            const subscribedUser = await stripe.subscriptions.retrieve(subscriptionId);
            return resolve(subscribedUser);
        }
        catch (error) {
            console.log("error is getSubscription Details from stripe ===>>", error);
            return reject(error);
        }
    })
}

module.exports.createRefund = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const refund = await stripe.refunds.create({
                charge: data.chargeId,
                amount: data.amount,
                reason: data.reason
            });
            return resolve(refund);

        } catch (err) {
            console.error("Error in createRefund: ", err);
            return reject(err);
        }
    });
};

module.exports.getPaymentIntentChargeId = async (paymentIntentId) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Retrieve the PaymentIntent
            const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

            // Extract the charge ID from the PaymentIntent object
            const chargeId = paymentIntent?.charges?.data[0]?.id;

            if (!chargeId) {
                throw new Error('Charge ID not found in PaymentIntent');
            }

            // Return the chargeId
            return resolve(chargeId);
        } catch (err) {
            console.error("Error in retrieving PaymentIntent chargeId: ", err);
            return reject(err);
        }
    });
};

module.exports.getSubscriptionChargeId = async (invoiceId) => {
    return new Promise(async (resolve, reject) => {
        try {
            // retrieve the invoiceId
            const invoice = await stripe.invoices.retrieve(invoiceId);

            const chargeId = invoice?.charge; // Get chargeId from the invoice

            if (!chargeId) {
                throw new Error('Charge ID not found in invoice');
            }
            //Return the ChargeId
            return resolve(chargeId);
        }
        catch (err) {
            console.log("Error in Retrieving Invoice ChargeId:", err);
            return reject(err);
        }
    })
}