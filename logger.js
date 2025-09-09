const fs = require('fs');
const path = require('path');

const logFilePath = path.join(__dirname, 'access.log');

function activityLogger(req, res, next) {
    const entry = {
        httpMethod: req.method,
        endpoint: req.url,
        timestamp: new Date().toISOString()
    };
    fs.appendFile(logFilePath, JSON.stringify(entry) + '\n', err => {
        if (err) {
            // Optionally handle logging errors
        }
    });
    next();
}

module.exports = activityLogger;
