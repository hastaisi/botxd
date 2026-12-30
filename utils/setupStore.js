const config = require("../config.json");
const { Setup } = require("../schemas/setup");

const cache = new Map();

function emptySetup() {
    return {
        banlog: null,
        mutelog: null,
        muteRoleId: null,
        chatMuteRoleId: null,
        voiceMuteRoleId: null,
        watchChannelId: null,
        welcomeChannelId: null,
        leaveChannelId: null,
        boostChannelId: null,
        verifyChannelId: null,
        verifyMessageId: null,
        verifyEmoji: null,
        verifyRoleId: null
    };
}

function setCache(guildId, data) {
    cache.set(String(guildId), {
        banlog: data.banlog || null,
        mutelog: data.mutelog || null,
        muteRoleId: data.muteRoleId || null,
        chatMuteRoleId: data.chatMuteRoleId || data.muteRoleId || null,
        voiceMuteRoleId: data.voiceMuteRoleId || null,
        watchChannelId: data.watchChannelId || null,
        welcomeChannelId: data.welcomeChannelId || null,
        leaveChannelId: data.leaveChannelId || null,
        boostChannelId: data.boostChannelId || null,
        verifyChannelId: data.verifyChannelId || null,
        verifyMessageId: data.verifyMessageId || null,
        verifyEmoji: data.verifyEmoji || null,
        verifyRoleId: data.verifyRoleId || null
    });
}

function getSetup(guildId) {
    return cache.get(String(guildId)) || emptySetup();
}

async function loadSetupCache() {
    const docs = await Setup.find().lean();
    cache.clear();
    for (const doc of docs) {
        setCache(doc.guildID, doc);
    }
}

async function updateSetup(guildId, fields) {
    const next = { ...fields };
    if (Object.prototype.hasOwnProperty.call(fields, "welcomeChannelId")) {
        next.leaveChannelId = fields.welcomeChannelId;
    } else if (Object.prototype.hasOwnProperty.call(fields, "leaveChannelId")) {
        next.welcomeChannelId = fields.leaveChannelId;
    }

    const doc = await Setup.findOneAndUpdate(
        { guildID: String(guildId) },
        { $set: next },
        { new: true, upsert: true }
    );
    setCache(guildId, doc);
    return getSetup(guildId);
}

function getLogChannel(guild, type) {
    const stored = cache.get(String(guild.id));
    const key = type === "ban" ? "banlog" : "mutelog";

    if (stored) {
        const id = stored[key];
        return id ? guild.channels.cache.get(id) || null : null;
    }

    const name = type === "ban"
        ? (config.banLogChannel || "ban-log")
        : (config.muteLogChannel || "mute-log");

    return guild.channels.cache.find((channel) => channel.name === name) || null;
}

module.exports = {
    getSetup,
    loadSetupCache,
    updateSetup,
    getLogChannel
};
