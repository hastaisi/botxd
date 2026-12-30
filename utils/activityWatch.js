const { ActivityType } = require("discord.js");
const config = require("../config.json");
const { getSetup } = require("./setupStore");

const STATUS_TEXT = {
    online: "çevrimiçi",
    idle: "boşta",
    dnd: "rahatsız etmeyin",
    offline: "çevrimdışı",
    invisible: "çevrimdışı"
};

const TRACKED_TYPES = new Set([
    ActivityType.Playing,
    ActivityType.Streaming,
    ActivityType.Listening,
    ActivityType.Watching,
    ActivityType.Competing
]);

function watchUserId() {
    return config.watchUserId || null;
}

function watchChannelIds(client) {
    const ids = new Set();
    if (config.watchChannelId) ids.add(String(config.watchChannelId));
    if (client?.guilds) {
        for (const guild of client.guilds.cache.values()) {
            const id = getSetup(guild.id).watchChannelId;
            if (id) ids.add(String(id));
        }
    }
    return [...ids];
}

function isWatchChannel(client, channelId) {
    return watchChannelIds(client).includes(String(channelId));
}

function watchEnabled(client) {
    return Boolean(watchUserId() && watchChannelIds(client).length);
}

function activityFingerprint(presence) {
    if (!presence) return "none";

    const activities = (presence.activities || [])
        .map((item) => [item.type, item.name, item.details || "", item.state || "", item.url || ""].join("|"))
        .join(";;");

    return `${presence.status || "offline"}::${activities}`;
}

function describeActivity(activity) {
    if (!activity) return null;

    const name = activity.name || "Bilinmeyen";
    const details = activity.details;
    const state = activity.state;

    if (activity.type === ActivityType.Listening && name === "Spotify") {
        const song = details || "Bilinmeyen şarkı";
        const artist = state || "Bilinmeyen sanatçı";
        return `Spotify'da **${song}** — **${artist}** dinliyor`;
    }

    switch (activity.type) {
        case ActivityType.Playing:
            return details ? `**${name}** oynuyor (${details})` : `**${name}** oynuyor`;
        case ActivityType.Streaming:
            return `**${name}** yayınlıyor${activity.url ? ` (${activity.url})` : ""}`;
        case ActivityType.Listening:
            return details ? `**${name}** dinliyor — ${details}` : `**${name}** dinliyor`;
        case ActivityType.Watching:
            return `**${name}** izliyor`;
        case ActivityType.Competing:
            return `**${name}** yarışıyor`;
        case ActivityType.Custom:
            return activity.state ? `özel durum: **${activity.state}**` : null;
        default:
            return `**${name}**`;
    }
}

function trackedActivities(presence) {
    return (presence?.activities || []).filter((item) => TRACKED_TYPES.has(item.type));
}

function buildWatchMessage(displayName, presence) {
    const status = STATUS_TEXT[presence?.status] || "bilinmiyor";
    const activities = trackedActivities(presence).map(describeActivity).filter(Boolean);

    if (!activities.length) return null;

    if (activities.length === 1) {
        return `**${displayName}** şu an ${activities[0]}. Durum: ${status}`;
    }

    return `**${displayName}** şu an:\n${activities.map((item) => `• ${item}`).join("\n")}\nDurum: ${status}`;
}

async function sendWatchUpdate(client, presence, reason) {
    if (!watchEnabled(client) || !presence) return;
    if (presence.userId !== watchUserId()) return;
    if (!trackedActivities(presence).length) return;

    const fingerprint = activityFingerprint(presence);
    if (client.lastWatchFingerprint === fingerprint) return;
    client.lastWatchFingerprint = fingerprint;

    const user = presence.user || await client.users.fetch(presence.userId).catch(() => null);
    const displayName = presence.member?.displayName || user?.globalName || user?.username || presence.userId;
    const content = buildWatchMessage(displayName, presence);
    if (!content) return;

    const payload = reason ? `${content}\n-# ${reason}` : content;

    for (const channelId of watchChannelIds(client)) {
        const channel = await client.channels.fetch(channelId).catch(() => null);
        if (!channel?.isTextBased()) {
            console.log("İzleme kanalı bulunamadı veya metin kanalı değil:", channelId);
            continue;
        }
        await channel.send({ content: payload }).catch((err) => {
            console.log("İzleme mesajı gönderilemedi:", err.message);
        });
    }
}

async function sendCurrentWatch(client) {
    if (!watchEnabled(client)) return;

    for (const guild of client.guilds.cache.values()) {
        const member = await guild.members.fetch(watchUserId()).catch(() => null);
        if (!member?.presence || !trackedActivities(member.presence).length) continue;
        await sendWatchUpdate(client, member.presence);
        return;
    }
}

module.exports = {
    watchEnabled,
    isWatchChannel,
    sendWatchUpdate,
    sendCurrentWatch
};
