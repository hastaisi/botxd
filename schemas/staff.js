const mongoose = require("mongoose");

const Staff = mongoose.models.Staff || mongoose.model("Staff", new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },
    roles: { type: [String], default: [] },
    users: { type: [String], default: [] }
}));

module.exports = { Staff };
