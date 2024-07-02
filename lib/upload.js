var multer = require('multer');
var multerS3 = require('multer-s3');
const { S3Client } = require('@aws-sdk/client-s3');

var s3 = new S3Client({
  region: env.AWS_REGION_NAME,
  credentials: {
    accessKeyId: env.AWS_SECRET_ACCESS_ID,
    secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
  }
});

// console.log("our s3 is credential is : ",env.AWS_SECRET_ACCESS_ID);

var upload = multer({
  storage: multerS3({
    s3: s3,
    bucket: env.AWS_BUCKET_NAME,
    acl: 'public-read',
    contentType: multerS3.AUTO_CONTENT_TYPE,
    metadata: function (req, file, cb) {
      cb(null, { fieldName: file.fieldname });
    },
    key: function (req, file, cb) {
      // cb(null, Date.now().toString() + file.originalname)
      cb(null, file.originalname)
    }
  })
});

module.exports = upload;