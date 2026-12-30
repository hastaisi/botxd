const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { parseTime, formatDuration } = require("../utils/time");
const config = require("../config.json");

module.exports = {
    name: "yavaş",
    description: "Kanal yavaş modunu ayarlar.",
    usage: "yavaş 10s / 0",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const raw = (args[0] || "").toLowerCase();
        if (!raw) {
            return warnAuto(message, `Kullanım: ${config.prefix}yavaş 10s · kapatmak için ${config.prefix}yavaş 0`);
        }

        let seconds = 0;
        if (!["0", "kapat", "kaldır", "kaldir", "off"].includes(raw)) {
            const asNumber = /^\d+$/.test(raw) ? Number(raw) * 1000 : parseTime(raw);
            if (!asNumber) return errorAuto(message, "Geçerli bir süre gir. Örnek: 5, 10s, 1m");
            seconds = Math.floor(asNumber / 1000);
        }

        if (seconds > 21600) return errorAuto(message, "Yavaş mod en fazla 6 saat olabilir.");

        try {
            await message.channel.setRateLimitPerUser(seconds, `${message.author.tag} yavaş mod`);
        } catch {
            return errorAuto(message, "Yavaş mod ayarlanamadı. Yetki eksik olabilir.");
        }

        if (!seconds) return successAuto(message, "Yavaş mod kapatıldı.");
        return successAuto(message, `Yavaş mod **${formatDuration(seconds * 1000)}** olarak ayarlandı.`);
    }
};
