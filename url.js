const mongoose = require("mongoose");

const LinkSchema = new mongoose.Schema({
  destinationUrl: { type: String, required: true },
  alias: { type: String, required: true, unique: true },
  shortLink: { type: String, required: true, unique: true },
  expiresOn: { type: Date, required: true },
  createdOn: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Link", LinkSchema);
