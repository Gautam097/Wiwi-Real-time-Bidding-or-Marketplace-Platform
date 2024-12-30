const moment = require('moment-timezone');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const csvParser = require('csv-parser');
const { v4: uuidv4 } = require('uuid');
const userService = require("../modules/users/services/user");

let sendErrorResponse = function (err, res) {
    return res.status(err.status_code || 200)
        .send({
            "status": "failure",
            "status_code": err.status_code || 500,
            message: err.message,
            error_description: err.error_description || '',
            data: err.data || {}
        });
};

let sendSuccessResponse = function (result, res, other) {
    let sendData = {
        "status": "success",
        "status_code": result.status_code || 200,
        message: result.message || 'SUCCESS!',
        data: result.data || {},
        totalcount: result.count || 0
    };
    sendData = { ...sendData, ...other };
    return res.status(result.status_code || 200).send(sendData);
};

let sendSubscriptionExpiryResponse = function (err, res) {
    return res.status(err.status_code || 204)
        .send({
            status: "failure",
            status_code: err.status_code || 204,
            message: err.message,
            error_description: err.error_description || '',
            data: err.data || {}
        });
};

let getCurrentDateAndTimeInCityTimezoneFromUTC = (cityTimezone) => {
    let a = moment.tz(new Date(), cityTimezone)
    return a;
};

let getDateAndTimeInCityTimezone = (date, cityTimezone) => {
    let a = moment.tz(date, cityTimezone)
    return a;
};

let roundNumber = (num) => {
    return Math.round(num * 100) / 100;
}

let generateOTP2 = () => {
    const defaultCodeLength = 6;
    const min = Math.pow(10, defaultCodeLength - 1);
    const max = Math.pow(10, defaultCodeLength) - 1;
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

let generateOTP = (codelength) => {
    return Math.floor(Math.random() * (Math.pow(10, (codelength - 1)) * 9)) + Math.pow(10, (codelength - 1));
};


let generatorRandomNumber = (length) => {
    if (typeof length == "undefined")
        length = 2;
    var token = "";
    var possible = "123456789";
    for (var i = 0; i < length; i++)
        token += possible.charAt(Math.floor(Math.random() * possible.length));
    return token;
};

// console.log("generateRandom number are predefined",generatorRandomNumber(9));

let generateRandomOrderID = (length) => {
    if (!length || length <= 0) {
        throw new Error("Length parameter must be a positive number greater than 0.");
    }

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let orderId = '';

    for (let i = 0; i < length; i++) {
        const randomIndex = Math.floor(Math.random() * characters.length);
        orderId += characters[randomIndex];
    }

    return orderId;
};


// console.log("our generate random orderId ============>>>",generateRandomOrderID(25));


let getScheduleData = (format, sd, st, pickupTimezone) => {
    let dateStructure = sd + " " + st;
    let ar = helper.getDateAndTimeInCityTimezone(dateStructure, pickupTimezone);
    let scheduledTime = ar.format('LT'); //08:30 PM
    let scheduledDate = ar.format('L'); //04/09/1986
    let scheduled_utcs = new Date(ar.utc().format());

    return { scheduledDate: scheduledDate, scheduledTime: scheduledTime, scheduled_utc: scheduled_utcs, currentUTC: new Date() };
};

let isValidDate = (date, format) => {
    var validDateFormat = moment(date, format).isValid();

    return validDateFormat;
};

let milesToMeter = (radius) => {
    return parseInt(radius * 1609.34);
};

let kmToMeter = (radius) => {
    return parseInt(radius * 1000);
};

let kmToMiles = (radius) => {
    return roundNumber(radius * 0.621371);
};

let MeterTomiles = (radius) => {
    return roundNumber(radius / 1609.34);
}

// "DD-MM HH:mm:ss.SSS"
const getLoggingTime = () => {
    let date = new Date();
    return pad(date.getUTCMonth() + 1)
        + '-' + pad(date.getUTCDate())
        + ' ' + pad(date.getUTCHours())
        + ':' + pad(date.getUTCMinutes())
        + ':' + pad(date.getUTCSeconds())
        + '.' + String((date.getUTCMilliseconds() / 1000).toFixed(3)).slice(2, 5);
}

const pad = (number) => {
    var r = String(number);
    if (r.length === 1) {
        r = '0' + r;
    }
    return r;
}
const hashPassword = async (password) => {
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);
    return { salt, hashedPassword };
};
const verifyPassword = async (hashedPassword, password) => {
    const validPassword = await bcrypt.compare(password, hashedPassword);
    return validPassword;
};
const generateToken = async (user, expiresIn = '15d') => {
    // console.log("tokenExpiresIn:", expiresIn)
    return jwt.sign(
        {
            id: user.id,
            email: user.email
        },
        global.env.JWT_SECRET,
        { expiresIn: expiresIn }
    );
};
const verifyToken = (token) => {
    return jwt.verify(
        token,
        global.env.JWT_SECRET
    );
};
const generateHashKey = (length = 30, start_with = "tok") => {
    return start_with + crypto.randomBytes(length).toString('hex');
};

// Function to convert CSV file to JSON array
const csvToJson = async (filePath) => {
    return new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream(filePath)
            .pipe(csvParser())
            .on('data', (data) => results.push(data))
            .on('end', () => {
                resolve(results);
            })
            .on('error', (error) => {
                reject(error);
            });
    });
};

const generateUUID = () => {
    // return uuidv4();
    const uuid = uuidv4();
    // console.log("uuid generated is =========>>>", uuid);
    return uuid;
};

const getCurrencySymbol = (currency) => {
    const symbols = { USD: '$', EUR: '€', GBP: '£' };
    return symbols[currency] || '$';
};

// Helper function to generate a unique transaction ID
const generateTransactionId = () => {
    return 'TXN' + Date.now();
};

// Function to calculate distance between two coordinates (lat1, lon1, lat2, lon2) using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers
    return distance;
}

// Helper function to convert degrees to radians
function deg2rad(deg) {
    return deg * (Math.PI / 180);
}

// Function to replace placeholders in the template
const replacePlaceholders = (template, placeholders) => {
    try {
        return template.replace(/{{(\w+)}}/g, (_, key) => placeholders[key] || '');
    }
    catch (err) {
        console.log("replacePlaceholders err", err);
    }
};

const incrementUnreadNotificationCount = async (userId) => {
    try {
        if (!userId) return;
        await userService.findAndUpdate(
            { _id: userId },
            { $inc: { notificationUnreadCount: 1 } } // Increment by 1
        );
        console.log(`Unread notification count incremented for user: ${userId}`);
    } catch (error) {
        console.log("Error incrementing notificationUnreadCount:", error);
    }
}

module.exports = {
    incrementUnreadNotificationCount,
    sendErrorResponse,
    sendSuccessResponse,
    getCurrentDateAndTimeInCityTimezoneFromUTC,
    getDateAndTimeInCityTimezone,
    roundNumber,
    generateOTP,
    generatorRandomNumber,
    getScheduleData,
    isValidDate,
    kmToMiles,
    milesToMeter,
    kmToMeter,
    MeterTomiles,
    getLoggingTime,
    hashPassword,
    verifyPassword,
    generateToken,
    verifyToken,
    generateHashKey,
    csvToJson,
    generateOTP2,
    generateRandomOrderID,
    generateUUID,
    getCurrencySymbol,
    generateTransactionId,
    calculateDistance,
    replacePlaceholders,
    sendSubscriptionExpiryResponse
}