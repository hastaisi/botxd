const { parseTime, formatDuration } = require("./time");

const MUTE_REASONS = [
    {
        id: "hakaret",
        label: "Hakaret",
        duration: parseTime("3h"),
        aliases: ["hakaret", "kufur", "küfür", "kufür", "hakaretetmek"]
    },
    {
        id: "rol",
        label: "Rol istemek",
        duration: parseTime("10m"),
        aliases: ["rol", "roliste", "rol-iste", "rolistemek"]
    },
    {
        id: "etiket",
        label: "Naruto / Sasuke etiketlemek",
        duration: parseTime("30m"),
        aliases: ["etiket", "naruto", "sasuke", "mention", "etiketlemek"]
    },
    {
        id: "spam",
        label: "Spam",
        duration: parseTime("1h"),
        aliases: ["spam", "spamlamak"]
    },
    {
        id: "flood",
        label: "Flood",
        duration: parseTime("2h"),
        aliases: ["flood", "floodlamak"]
    },
    {
        id: "kavga",
        label: "Ortam bozmak / kavga",
        duration: parseTime("1h"),
        aliases: ["kavga", "ortam", "ortambozmak", "kavgaçıkarmak", "kavgacikarmak"]
    },
    {
        id: "yonetim",
        label: "Yönetim ekibini etiketlemek",
        duration: parseTime("1h"),
        aliases: ["yonetim", "yönetim", "yetkili", "yetkilietiket", "admin"]
    }
];

function normalizeKey(text) {
    return String(text || "")
        .toLocaleLowerCase("tr")
        .replace(/\s+/g, "")
        .replace(/-/g, "");
}

function findMuteReason(text) {
    const key = normalizeKey(text);
    if (!key) return null;
    return MUTE_REASONS.find((reason) => {
        if (reason.id === key) return true;
        return reason.aliases.some((alias) => normalizeKey(alias) === key);
    }) || null;
}

function reasonListText(prefix = ".") {
    return MUTE_REASONS.map((reason) => {
        return `• \`${prefix}mute @üye ${reason.id}\` — ${reason.label} (**${formatDuration(reason.duration)}**)`;
    }).join("\n");
}

module.exports = {
    MUTE_REASONS,
    findMuteReason,
    reasonListText
};
