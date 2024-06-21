const fs = require('fs');

module.exports.loadEnvFromFile = (filePath) => {
    try {
        const data = fs.readFileSync(filePath, 'utf8');
        const config = JSON.parse(data);
        Object.keys(config).forEach(key => {
            process.env[key] = config[key];
        });
        // console.log(`Loaded environment variables from ${filePath}`);
        // console.log("process.env", process.env)
    } catch (err) {
        console.error(`Error loading environment variables from ${filePath}:`, err);
    }
}