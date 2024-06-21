module.exports = {
    apps: [
        {
            name: "wiwi-API",
            script: "./server.js",
            watch: false,
            env_staging: {
                "PORT": process.env.PORT || 4044,
                "NODE_ENV": "development"
            },
            env_production: {
                "PORT": process.env.PORT || 4044,
                "NODE_ENV": "production",
            }
        }
    ]
}