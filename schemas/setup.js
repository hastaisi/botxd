const mongoose = require("mongoose");

const Setup = mongoose.models.Setup || mongoose.model("Setup", new mongoose.Schema({
    guildID: { type: String, required: true, unique: true },
    banlog: { type: String, default: null },
    mutelog: { type: String, default: null },
    muteRoleId: { type: String, default: null },
    chatMuteRoleId: { type: String, default: null },
    voiceMuteRoleId: { type: String, default: null },
    watchChannelId: { type: String, default: null },
    welcomeChannelId: { type: String, default: null },
    leaveChannelId: { type: String, default: null },
    boostChannelId: { type: String, default: null },
    verifyChannelId: { type: String, default: null },
    verifyMessageId: { type: String, default: null },
    verifyEmoji: { type: String, default: null },
    verifyRoleId: { type: String, default: null }
}));

module.exports = { Setup };
