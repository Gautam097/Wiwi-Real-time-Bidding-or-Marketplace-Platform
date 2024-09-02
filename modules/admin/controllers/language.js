'use strict'
const utils = require('../../../utils/globals');
const service = require('../services/language');
const logger = require('../../../config/logger');
const LocaleCode = require('locale-code');

exports.list = async (req, res) => {
    try {
        let data = req.body;

        var pageSize = data.limit || 10;
        var sortByField = data.orderBy || "dateCreatedUtc";
        var sortOrder = data.order || -1;
        var pageNo = data.page || 1;

        let obj = {};

        if (data.fieldName && data.fieldValue) {
            obj[data.fieldName] = { $regex: data.fieldValue || '', $options: 'i' };
        }

        if (data.search) {
            data.search = data.search.trim();
            obj['$or'] = [{
                languageName: { $regex: data.search || '', $options: 'i' }
            }, {
                languageNativeName: { $regex: data.search || '', $options: 'i' }
            },{
                languageCode: { $regex: data.search || '', $options: 'i' }
            }];
        }
        if(data.status){
            obj.status = data.status
        }
        let count = await service.countData(obj);
        let aggregateList = await service.aggregateList(obj, sortByField, sortOrder, pageNo, pageSize);
        if (aggregateList.length == 0) {
            return utils.sendSuccessResponse({ message: __("LANGUAGE_LIST_EMPTY"), data: [], count: 0 }, res);
        };
        return utils.sendSuccessResponse({ message: __("LANGUAGE_LIST_SUCCESS"), data: aggregateList, count: count }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Language list error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        return utils.sendErrorResponse(error, res);
    }
}

exports.add = async (req, res) => {
    try {
        var data = req.body;
        if (!data.languageName) {
            return utils.sendErrorResponse({ message: __("LANGUAGE_NAME_IS_REQUIRED"), data: {} }, res);
        };
        if (!data.localeCode) {
            return utils.sendErrorResponse({ message: __("LOCALE_CODE_IS_REQUIRED"), data: {} }, res);
        };
        if (!LocaleCode.validateLanguageCode(data.localeCode)) {
            return utils.sendErrorResponse({ message: __("INVALID_LANGUAGE_CODE"), data: {} }, res);
        }
        data.languageCode = LocaleCode.getLanguageCode(data.localeCode); // 'en'
        var checkLanguage = await service.findOne({ localeCode: data.localeCode });
        if (checkLanguage != null) {
            return utils.sendErrorResponse({ message: __("LANGUAGE_ALREADY_EXISTS"), data: {} }, res);
        }
        data.languageName = LocaleCode.getLanguageName(data.localeCode); // 'Chinese'
        data.languageNativeName = LocaleCode.getLanguageNativeName(data.localeCode); //'中文'
        data.countryCode = LocaleCode.getCountryCode(data.localeCode); // 'US'
        data.countryName = LocaleCode.getCountryName(data.localeCode); // 'United States'
        data.status = "active";
        data.countryCode = data.countryCode;
        data.flagUrl = "https://country-flag.s3.amazonaws.com/" + data.countryCode.toLowerCase() + ".png";

        console.log("data for add language--->", data);
        const language = await service.createOne(data);
        return utils.sendSuccessResponse({ message:__("LANGUAGE_ADDED_SUCCESS"), data: language }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Language add error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        return utils.sendErrorResponse(error, res);
    }
},

exports.getById = async (req, res) => {
    try {
        if (!req.params._id) {
            return res.json(helper.showValidationErrorResponse('LANGUAGE_ID_IS_REQUIRED'));
        }
        const language = await service.findOne({ _id: req.params._id });
        if(!language){
            return utils.sendErrorResponse({ message: __("LANGUAGE_NOT_FOUND"), data: {} }, res);
        }
        return utils.sendSuccessResponse({ message:__("LANGUAGE_DETAILS_SUCCESS"), data: language }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Language get by id error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        utils.sendErrorResponse(error, res);
    }
},

exports.update = async (req, res) => {
    try {
        var data = req.body;
        if (!data.languageName) {
            return utils.sendErrorResponse({ message: __("LANGUAGE_NAME_IS_REQUIRED"), data: {} }, res);
        };
        if (!data.localeCode) {
            return utils.sendErrorResponse({ message: __("LOCALE_CODE_IS_REQUIRED"), data: {} }, res);
        };
        if (!LocaleCode.validateLanguageCode(data.localeCode)) {
            return utils.sendErrorResponse({ message: __("INVALID_LANGUAGE_CODE"), data: {} }, res);
        }
        data.languageCode = LocaleCode.getLanguageCode(data.localeCode); // 'en'
        var checkLanguage = await service.findOne({ localeCode: data.localeCode, _id: { $ne: req.params._id } });
        if (checkLanguage != null) {
            return utils.sendErrorResponse({ message: __("LANGUAGE_ALREADY_EXISTS"), data: {} }, res);
        }
        data.languageName = LocaleCode.getLanguageName(data.localeCode); // 'Chinese'
        data.languageNativeName = LocaleCode.getLanguageNativeName(data.localeCode); //'中文'
        data.countryCode = LocaleCode.getCountryCode(data.localeCode); // 'US'
        data.countryName = LocaleCode.getCountryName(data.localeCode); // 'United States'
        data.status = "yes";
        data.countryCode = data.countryCode;
        data.flagUrl = "https://country-flag.s3.amazonaws.com/" + data.countryCode.toLowerCase() + ".png";
        const language = await service.findAndUpdate({ _id: req.params._id }, { $set: data });
        return utils.sendSuccessResponse({ message:__("LANGUAGE_UPDATE_SUCCESS"), data: language }, res);
    } 
    catch (error) {
        logger.error(req.logAction, "Language update error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        return utils.sendErrorResponse(error, res);
    }
},

exports.remove = async (req, res) => {
    try {
        if (!req.params._id) {
            return res.json(helper.showValidationErrorResponse('LANGUAGE_ID_IS_REQUIRED'));
        }
        const language = await service.findOne({ _id: req.params._id });
        if(!language){
            return utils.sendErrorResponse({ message: __("LANGUAGE_NOT_FOUND"), data: {} }, res);
        }
        await service.remove(req.params._id);
        return utils.sendSuccessResponse({ message:__("LANGUAGE_REMOVE_SUCCESS"), data: {} }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Language remove error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        return utils.sendErrorResponse(error, res);
    }
},

exports.getLanguagesCode = async (req, res) => {
    try {
        var languages = [
            // { "af": "Afrikaans" },
            // { "sq": "Albanian" },
            // { "am": "Amharic" },
            // { "ar-DZ": "Arabic - Algeria" },
            // { "ar-BH": "Arabic - Bahrain" },
            // { "ar-EG": "Arabic - Egypt" },
            // { "ar-IQ": "Arabic - Iraq" },
            // { "ar-JO": "Arabic - Jordan" },
            // { "ar-KW": "Arabic - Kuwait" },
            // { "ar-LB": "Arabic - Lebanon" },
            // { "ar-LY": "Arabic - Libya" },
            // { "ar-MA": "Arabic - Morocco" },
            // { "ar-OM": "Arabic - Oman" },
            // { "ar-QA": "Arabic - Qatar" },
            // { "ar-SA": "Arabic - Saudi Arabia" },
            // { "ar-SY": "Arabic - Syria" },
            // { "ar-TN": "Arabic - Tunisia" },
            // { "ar-AE": "Arabic - United Arab Emirates" },
            // { "ar-YE": "Arabic - Yemen" },
            // { "hy": "Armenian" },
            // { "as": "Assamese" },
            // { "az-AZ": "Azeri - Cyrillic" },
            // { "eu": "Basque" },
            // { "be": "Belarusian" },
            // { "bn": "Bengali - Bangladesh" },
            // { "bs": "Bosnian" },
            // { "bg": "Bulgarian" },
            // { "my": "Burmese" },
            // { "ca": "Catalan" },
            // { "zh-CN": "Chinese - China" },
            // { "zh-HK": "Chinese - Hong Kong SAR" },
            // { "zh-MO": "Chinese - Macau SAR" },
            // { "zh-SG": "Chinese - Singapore" },
            // { "zh-TW": "Chinese - Taiwan" },
            // { "hr": "Croatian" },
            // { "cs": "Czech" },
            // { "da": "Danish" },
            // { "dv": "Divehi; Dhivehi; Maldivian" },
            //{ "nl-BE": "Dutch - Belgium" },
            // { "nl-NL": "Dutch - Netherlands" },
            // { "en-AU": "English - Australia" },
            // { "en-BZ": "English - Belize" },
            // { "en-CA": "English - Canada" },
            // { "en-CB": "English - Caribbean" },
            // { "en-GB": "English - Great Britain" },
            // { "en-IN": "English - India" },
            // { "en-IE": "English - Ireland" },
            // { "en-JM": "English - Jamaica" },
            // { "en-NZ": "English - New Zealand" },
            // { "en-PH": "English - Phillippines" },
            // { "en-ZA": "English - Southern Africa" },
            // { "en-TT": "English - Trinidad" },
            { "en-US": "English - United States" },
            // { "et": "Estonian" },
            // { "fo": "Faroese" },
            // { "fa": "Farsi - Persian" },
            // { "fi": "Finnish" },
            // { "fr-BE": "French - Belgium" },
            // { "fr-CA": "French - Canada" },
            // { "fr-FR": "French - France" },
            // { "fr-LU": "French - Luxembourg" },
            // { "fr-CH": "French - Switzerland" },
            // { "mk": "FYRO Macedonia" },
            // { "gd-IE": "Gaelic - Ireland" },
            // { "gd": "Gaelic - Scotland" },
            // { "de-AT": "German - Austria" },
            // { "de-DE": "German - Germany" },
            // { "de-LI": "German - Liechtenstein" },
            // { "de-LU": "German - Luxembourg" },
            // { "de-CH": "German - Switzerland" },
            // { "el": "Greek" },
            // { "gn": "Guarani - Paraguay" },
            // { "gu": "Gujarati" },
            // { "he": "Hebrew" },
            // { "hi": "Hindi" },
            // { "hu": "Hungarian" },
            //{ "is": "Icelandic" },
            //{ "id": "Indonesian" },
            // { "it-IT": "Italian - Italy" },
            //{ "it-CH": "Italian - Switzerland" },
            // { "ja": "Japanese" },
            // { "kn": "Kannada" },
            // { "ks": "Kashmiri" },
            // { "kk": "Kazakh" },
            // { "km": "Khmer" },
            // { "ko": "Korean" },
            // { "lo": "Lao" },
            // { "la": "Latin" },
            // { "lv": "Latvian" },
            // { "lt": "Lithuanian" },
            // { "ms-BN": "Malay - Brunei" },
            // { "ms-MY": "Malay - Malaysia" },
            // { "ml": "Malayalam" },
            // { "mt": "Maltese" },
            // { "mi": "Maori" },
            // { "mr": "Marathi" },
            // { "mn": "Mongolian" },
            // { "ne": "Nepali" },
            // { "no-NO": "Norwegian - Bokml" },
            // { "or": "Oriya" },
            // { "pl": "Polish" },
            // { "pt-BR": "Portuguese - Brazil" },
            { "pt-PT": "Portuguese - Portugal" },
            // { "pa": "Punjabi" },
            // { "rm": "Raeto-Romance" },
            // { "ro-MO": "Romanian - Moldova" },
            // { "ro": "Romanian - Romania" },
            // { "ru": "Russian" },
            // { "ru-MO": "Russian - Moldova" },
            // { "sa": "Sanskrit" },
            // { "sr-SP": "Serbian - Cyrillic" },
            // { "tn": "Setsuana" },
            // { "sd": "Sindhi" },
            // { "si": "Sinhala; Sinhalese" },
            // { "sk": "Slovak" },
            // { "sl": "Slovenian" },
            // { "so": "Somali" },
            // { "sb": "Sorbian" },
            // { "es-AR": "Spanish - Argentina" },
            // { "es-BO": "Spanish - Bolivia" },
            // { "es-CL": "Spanish - Chile" },
            // { "es-CO": "Spanish - Colombia" },
            // { "es-CR": "Spanish - Costa Rica" },
            // { "es-DO": "Spanish - Dominican Republic" },
            // { "es-EC": "Spanish - Ecuador" },
            // { "es-SV": "Spanish - El Salvador" },
            // { "es-GT": "Spanish - Guatemala" },
            // { "es-HN": "Spanish - Honduras" },
            // { "es-MX": "Spanish - Mexico" },
            // { "es-NI": "Spanish - Nicaragua" },
            // { "es-PA": "Spanish - Panama" },
            // { "es-PY": "Spanish - Paraguay" },
            // { "es-PE": "Spanish - Peru" },
            // { "es-PR": "Spanish - Puerto Rico" },
            { "es-ES": "Spanish" },
            // { "es-ES": "Spanish - Spain (Traditional)" },
            // { "es-UY": "Spanish - Uruguay" },
            // { "es-VE": "Spanish - Venezuela" },
            // { "sw": "Swahili" },
            // { "sv-FI": "Swedish - Finland" },
            // { "sv-SE": "Swedish - Sweden" },
            // { "tg": "Tajik" },
            // { "ta": "Tamil" },
            // { "tt": "Tatar" },
            // { "te": "Telugu" },
            // { "th": "Thai" },
            // { "bo": "Tibetan" },
            // { "ts": "Tsonga" },
            // { "tr": "Turkish" },
            // { "tk": "Turkmen" },
            // { "uk": "Ukrainian" },
            // { "ur": "Urdu" },
            // { "uz-UZ": "Uzbek - Cyrillic" },
            // { "vi": "Vietnamese" },
            // { "cy": "Welsh" },
            // { "xh": "Xhosa" },
            // { "yi": "Yiddish" },
            // { "zu": "Zulu" }
        ];
        return utils.sendSuccessResponse({ message:__("LANGUAGE_CODES_SUCCESS"), data: languages }, res);
    }
    catch (error) {
        logger.error(req.logAction, "Language get codes error", "ERROR" + ":" + error.message, "STACK" + ":" + error.stack);
        error.error_description = "Language controller";
        return utils.sendErrorResponse(error, res);
    }
}