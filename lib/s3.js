const fs = require('fs');
const path = require('path');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const upload = require('./upload');
const uploadAny = upload.any();

var s3 = new S3Client({
    region: env.AWS_REGION_NAME,
    credentials: {
        accessKeyId: env.AWS_SECRET_ACCESS_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    }
});

module.exports.uploadLocalXlsmFile = async (type, date) => {
    return new Promise(async (resolve, reject) => {
        try {
            const fileName = 'output.xlsm';
            var ss = date.toString();

            fs.readFile(fileName, (err, data) => {
                if (err) throw err;
                // var bufferObject = new Buffer.from(JSON.stringify(data));
                const params = {
                    Bucket: env.AWS_BUCKET_NAME,
                    Key: `${type}_${ss}.xlsm`,
                    Body: data,
                    ACL: 'public-read',
                    ContentType: 'application/vnd.ms-excel.sheet.macroEnabled.12',
                };
                console.log("key------------>", params.Key);
                s3.upload(params, function (s3Err, data) {
                    if (s3Err) throw s3Err
                    console.log(`File uploaded successfully at ${data.Location}`)
                    return resolve(data.Location);
                });
            });
        }
        catch (err) {
            return reject(err);
        }
    });
}

module.exports.uploadLocalXlsmFiles = async (fileName, type, date) => {
    return new Promise((resolve, reject) => {
        try {
            const filePath = path.join(__dirname, '../public/', fileName);
            
            fs.readFile(filePath, (err, data) => {
                if (err) return reject(err);

                const params = {
                    Bucket: env.AWS_BUCKET_NAME,
                    Key: `${type}_${date.getTime()}.csv`,
                    Body: data,
                    ACL: 'public-read',
                    ContentType: 'text/csv',
                };

                uploadAny(params, (s3Err, data) => {
                    if (s3Err) return reject(s3Err);
                    console.log(`File uploaded successfully at ${data.Location}`);
                    resolve(data.Location);
                });
            });
        } catch (err) {
            reject(err);
        }
    });
};

module.exports.uploadPDFToS3 = async (stream, name, date) => {
    return new Promise(async (resolve, reject) => {
        var ss = date.toString();
        const params = {
            Bucket: env.AWS_BUCKET_NAME,
            Key: `${name}_${ss}.pdf`,
            Body: stream,
            ACL: 'public-read',
            ContentType: `application/pdf`
        }
        try {
            const { Location } = await s3.upload(params).promise();
            return resolve({ location: Location });
        } catch (err) {
            console.log(err);
            return reject(err);
        }
    });
}

module.exports.uploadImageDataToS3 = async (imageData) => {
    return new Promise(async (resolve, reject) => {

        try {
            console.log("imageData", imageData);
            var ss = Date.now().toString();
            const type = 'png';
            const putObjectCommand = new PutObjectCommand({
                Bucket: env.AWS_BUCKET_NAME,
                Key: `${ss}.${type}`,
                Body: imageData,
                ACL: 'public-read',
                ContentEncoding: 'base64',
                ContentType: `image/${type}`
            });

            s3.send(putObjectCommand)
                .then((data) => {
                    console.log("Successfully uploaded data to S3", data);
                    return resolve({ location: `${ss}.${type}`, baseUrl: `https://${env.AWS_BUCKET_NAME}.s3.amazonaws.com/` });
                })
                .catch((error) => {
                    console.error("Error uploading data to S3", error);
                    return reject(error);
                });
        }
        catch (error) {
            console.log(error);
            return reject(error, null);
        }
    });
};

module.exports.deleteFromAWS = async (keyimage) => {
    return new Promise(async (resolve, reject) => {
        try {
            var forimage = keyimage.split("/");
            var n = forimage.length;
            keyimage = forimage[n - 1];
            var params = {
                Bucket: env.AWS_BUCKET_NAME,
                Key: keyimage
            };
            s3.deleteObject(params, function (err, data) {
                if (err) {
                    console.log(err);
                }
                else {
                    return resolve(data);
                }
            });
        }
        catch (err) {
            console.log(err);
            return reject(err);
        }
    });

}

module.exports.uploadThumbnailToS3 = async (stream, name) => {
    let bodyName = `${new Date().getTime()}${name}.png`;

    const putObjectCommand = new PutObjectCommand({
        Bucket: env.AWS_BUCKET_NAME,
        Key: bodyName,
        Body: fs.readFileSync(stream),
        ACL: 'public-read',
        ContentType: `application/png`
    });

    try {
        const response = await s3.send(putObjectCommand);
        console.log("uploaded successfully", response);

        const imageUrl = `https://${env.AWS_BUCKET_NAME}.s3.amazonaws.com/${bodyName}`;
        return imageUrl;
    } catch (err) {
        console.log(err);
    }
}

module.exports.uploadToS3 = async (file, id) => {
    return new Promise(async (resolve, reject) => {
        try {
            console.log("file", file, id);
            let fileData = fs.readFileSync(file.filepath);
            let bodyName = `${new Date().getTime()}${id}.${file.mimetype.substring(file.mimetype.lastIndexOf("/") + 1)}`;
            const putObjectCommand = new PutObjectCommand({
                Bucket: env.AWS_BUCKET_NAME,
                Key: bodyName,
                Body: fileData,
                ACL: 'public-read',
                ContentType: fileData.mimetype
            });
            await s3.send(putObjectCommand);
            return resolve({ location: bodyName, baseUrl: `https://${env.AWS_BUCKET_NAME}.s3.amazonaws.com/` });
        }
        catch (err) {
            console.log(err);
            return reject(err);
        }
    });
}