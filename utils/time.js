const ms = require("ms");

function parseTime(text) {
    text = String(text).toLowerCase();
    const fromMs = ms(text);
    if (fromMs) return fromMs;

    const conversions = [
        { regex: /(\d+)\s*(saniye|sn|s)/, mult: 1000 },
        { regex: /(\d+)\s*(dakika|dk|m)/, mult: 60000 },
        { regex: /(\d+)\s*(saat|h)/, mult: 3600000 },
        { regex: /(\d+)\s*(gün|d)/, mult: 86400000 },
        { regex: /(\d+)\s*(hafta|w)/, mult: 604800000 }
    ];

    for (const item of conversions) {
        const match = text.match(item.regex);
        if (match) return Number(match[1]) * item.mult;
    }

    return null;
}

function formatDuration(value) {
    const sec = Math.floor(value / 1000) % 60;
    const min = Math.floor(value / 60000) % 60;
    const hour = Math.floor(value / 3600000) % 24;
    const day = Math.floor(value / 86400000);

    const out = [];
    if (day) out.push(`${day} gün`);
    if (hour) out.push(`${hour} saat`);
    if (min) out.push(`${min} dakika`);
    if (sec) out.push(`${sec} saniye`);
    return out.join(" ") || "0 saniye";
}

module.exports = {
    parseTime,
    formatDuration
};
