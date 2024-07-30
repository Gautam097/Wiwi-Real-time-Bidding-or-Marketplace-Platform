var admin = require("firebase-admin");

var serviceAccount = require("../../../config/firebase");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
