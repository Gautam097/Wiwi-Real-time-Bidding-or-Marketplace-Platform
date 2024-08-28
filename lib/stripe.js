const Stripe = require('stripe');
const userService = require('../modules/users/services/user');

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

// module.exports.createOneTimePaymentSession = async (data) => {
//     return new Promise(async (resolve, reject) => {
//         try {
//             // Fetch user details including shipping addresses
//             const user = await userService.findOne({ _id: data.userId });

//             if (!user || !user.userAddress) {
//                 return reject(new Error("User or shipping address not found"));
//             }

//             // Find the default shipping address
//             const defaultAddress = user.userAddress.find(address => address.setDefaultAddress === true);

//             console.log('from createOneTimePaymentSession ==========>> user Address',defaultAddress);

//             if (!defaultAddress) {
//                 return reject(new Error("Default shipping address not found"));
//             }

//             const session = await stripe.checkout.sessions.create({
//                 success_url: data.successUrl,
//                 cancel_url: data.returnUrl,
//                 payment_method_types: ['card'],
//                 shipping_address_collection: {
//                     allowed_countries: ['US', 'CA', 'IN'], // Adjust based on your requirements
//                 },
//                 line_items: [
//                     {
//                         price_data: {
//                             currency: 'usd', // Change currency if needed
//                             product_data: {
//                                 name: data.productName, // Name of the product
//                                 description: data.productDescription, // Optional product description
//                             },
//                             unit_amount: data.amount * 100, // Amount in cents
//                         },
//                         quantity: 1,
//                     },
//                 ],
//                 mode: 'payment', // Use 'payment' mode for one-time payments
//                 customer_email: user.email,
//                 client_reference_id: data.userId?.toString(), // Optional: link to a user
//                 shipping: {
//                     name: user.name,
//                     address: {
//                         line1: defaultAddress.addressLine1,
//                         line2: defaultAddress.addressLine2,
//                         city: defaultAddress.city,
//                         state: defaultAddress.state,
//                         postal_code: defaultAddress.pincode,
//                         country: defaultAddress.country
//                     },
//                 },
//             });
//             return resolve(session);
//         } catch (err) {
//             console.error("Error in create One-Time Payment Session: ", err);
//             return reject(err);
//         }
//     });
// }

module.exports.createOneTimePaymentSession = async (data) => {
    return new Promise(async (resolve, reject) => {
        try {
            // Fetch user details including shipping addresses
            const user = await userService.findOne({ _id: data.userId });

            if (!user || !user.userAddress) {
                return reject(new Error("User or shipping address not found"));
            }

            // Find the default shipping address
            const defaultAddress = user.userAddress.find(address => address.setDefaultAddress === true);

            console.log('from createOneTimePaymentSession ==========>> user Address', defaultAddress);

            if (!defaultAddress) {
                return reject(new Error("Default shipping address not found"));
            }

            const session = await stripe.checkout.sessions.create({
                success_url: data.successUrl,
                cancel_url: data.returnUrl,
                payment_method_types: ['card'],
                shipping_address_collection: {
                    allowed_countries: ['US', 'CA', 'IN'], // Adjust based on your requirements
                },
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
                        quantity: data.quantity,
                    },
                ],
                mode: 'payment', // Use 'payment' mode for one-time payments
                customer_email: user.email,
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