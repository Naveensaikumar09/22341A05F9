const express = require('express');
const mongoose = require('mongoose');
const shortid = require('shortid');
const activityLogger = require('./logger');
const Link = require('./url');

const server = express();
server.use(express.json());
server.use(activityLogger);

const APP_PORT = 3000;
const DATABASE_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/urlshortener';

mongoose.connect(DATABASE_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

function isValidAlias(alias) {
    return /^[a-zA-Z0-9]{4,20}$/.test(alias);
}

// Endpoint to shorten URL
server.post('/shorten', async (req, res) => {
    const { destinationUrl, alias, validityMinutes } = req.body;
    if (!destinationUrl || typeof destinationUrl !== 'string') {
        return res.status(400).json({ error: "Missing or invalid 'destinationUrl'" });
    }
    let code;
    if (alias) {
        if (!isValidAlias(alias)) {
            return res.status(400).json({ error: "Alias must be alphanumeric and 4-20 characters" });
        }
        code = alias;
    } else {
        code = shortid.generate();
    }
    const shortLink = `http://localhost:${APP_PORT}/${code}`;
    const expiresOn = new Date(Date.now() + ((validityMinutes || 30) * 60 * 1000));
    try {
        const exists = await Link.findOne({ alias: code });
        if (exists) {
            return res.status(400).json({ error: "Alias already exists" });
        }
        const linkDoc = new Link({
            destinationUrl,
            alias: code,
            shortLink,
            expiresOn
        });
        await linkDoc.save();
        res.json({ shortLink });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// Redirect from short URL to long URL
server.get('/:code', async (req, res) => {
    const { code } = req.params;
    try {
        const linkDoc = await Link.findOne({ alias: code });
        if (!linkDoc) {
            return res.status(404).json({ error: "Alias does not exist" });
        }
        if (Date.now() > linkDoc.expiresOn.getTime()) {
            return res.status(410).json({ error: "Link expired" });
        }
        res.redirect(linkDoc.destinationUrl);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});

// Handle unknown routes
server.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// Start server
server.listen(APP_PORT, () => {
    console.log(`Server running at http://localhost:${APP_PORT}`);
});
