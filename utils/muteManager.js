const { ChannelType } = require("discord.js");
const config = require("../config.json");
const { Punitives } = require("../schemas/punitives");

const MAX_TIMEOUT = 2147483647;

const TIP = {
    chat: "Mute",
    voice: "VoiceMute"
};

const CHAT_OVERWRITES = {
    SendMessages: false,
    AddReactions: false,
    CreatePublicThreads: false,
    CreatePrivateThreads: false,
    SendMessagesInThreads: false
};

const VOICE_OVERWRITES = {
    Speak: false,
    Stream: false,
    UseVAD: false
};

function getMuteRoles(guild) {
    const { getSetup } = require("./setupStore");
    const setup = getSetup(guild.id);

    const chatId = setup.chatMuteRoleId || setup.muteRoleId;
    const voiceId = setup.voiceMuteRoleId;

    const chat = chatId ? guild.roles.cache.get(chatId) : null;
    const voice = voiceId ? guild.roles.cache.get(voiceId) : null;

    return {
        chat: chat || (!chatId ? guild.roles.cache.find((role) => role.name === (config.muteRoleName || "Muted")) : null),
        voice
    };
}

function muteRoleFor(guild, type) {
    return getMuteRoles(guild)[type] || null;
}

function hasMuteType(member, type) {
    const role = muteRoleFor(member.guild, type);
    return Boolean(role && member.roles.cache.has(role.id));
}

async function applyMuteOverwrites(guild, role, type) {
    const overwrites = type === "voice" ? VOICE_OVERWRITES : CHAT_OVERWRITES;

    for (const channel of guild.channels.cache.values()) {
        const isCategory = channel.type === ChannelType.GuildCategory;
        const orphan = !channel.parent && !isCategory && !channel.isThread?.();

        if (isCategory || orphan) {
            await channel.permissionOverwrites.edit(role, overwrites).catch(() => {});
        }
    }

    await resyncCategoryChannels(guild);
}

async function resyncCategoryChannels(guild) {
    let synced = 0;
    for (const channel of guild.channels.cache.values()) {
        if (!channel.parent || channel.isThread?.()) continue;
        if (typeof channel.lockPermissions !== "function") continue;
        await channel.lockPermissions().catch(() => {});
        synced += 1;
    }
    return synced;
}

async function addMuteType(member, type, reason) {
    const role = muteRoleFor(member.guild, type);
    if (!role) return null;
    await member.roles.add(role, reason);
    return role;
}

async function removeMuteType(guild, userId, type, reason) {
    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) return;

    const role = muteRoleFor(guild, type);
    if (!role || !member.roles.cache.has(role.id)) return;
    await member.roles.remove(role, reason).catch(() => {});
}

function timeoutKey(userId, type) {
    return `${userId}:${type}`;
}

function ensureTimeoutMap(client) {
    if (!client.muteTimeouts) client.muteTimeouts = new Map();
    return client.muteTimeouts;
}

function clearMuteTimeout(client, userId, type) {
    const timeouts = ensureTimeoutMap(client);
    if (type) {
        const existing = timeouts.get(timeoutKey(userId, type));
        if (existing) {
            clearTimeout(existing);
            timeouts.delete(timeoutKey(userId, type));
        }
        return;
    }

    for (const kind of ["chat", "voice"]) {
        clearMuteTimeout(client, userId, kind);
    }
}

function scheduleUnmute(client, guild, userId, endsAt, type = "chat") {
    const timeouts = ensureTimeoutMap(client);
    clearMuteTimeout(client, userId, type);

    const remaining = new Date(endsAt).getTime() - Date.now();
    const key = timeoutKey(userId, type);

    const finish = async () => {
        timeouts.delete(key);
        await removeMuteType(guild, userId, type, "Mute süresi bitti");
        await Punitives.updateMany(
            { Uye: userId, Tip: TIP[type], Aktif: true },
            { Aktif: false, Kalkma: new Date() }
        ).catch(() => {});
    };

    if (remaining <= 0) {
        finish();
        return;
    }

    const wait = Math.min(remaining, MAX_TIMEOUT);
    const timeout = setTimeout(async () => {
        if (Date.now() < new Date(endsAt).getTime()) {
            scheduleUnmute(client, guild, userId, endsAt, type);
            return;
        }
        await finish();
    }, wait);

    timeouts.set(key, timeout);
}

async function restoreMutes(client) {
    const aktifMuteler = await Punitives.find({
        Tip: { $in: ["Mute", "VoiceMute"] },
        Aktif: true
    }).catch(() => []);
    if (!aktifMuteler.length) return;

    for (const mute of aktifMuteler) {
        const type = mute.Tip === "VoiceMute" ? "voice" : "chat";
        for (const guild of client.guilds.cache.values()) {
            const member = await guild.members.fetch(mute.Uye).catch(() => null);
            if (!member) continue;
            scheduleUnmute(client, guild, mute.Uye, mute.Bitis || 0, type);
        }
    }
}

module.exports = {
    TIP,
    getMuteRoles,
    muteRoleFor,
    hasMuteType,
    applyMuteOverwrites,
    resyncCategoryChannels,
    addMuteType,
    removeMuteType,
    clearMuteTimeout,
    scheduleUnmute,
    restoreMutes
};
