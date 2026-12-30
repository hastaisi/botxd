const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "çek",
    description: "Üyeyi bulunduğun ses kanalına çeker.",
    usage: "çek @kullanıcı / ID",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const kanal = message.member.voice?.channel;
        if (!kanal) return warnAuto(message, "Önce bir ses kanalına gir.");

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);

        if (!member) {
            return warnAuto(message, `Kullanım: ${config.prefix}çek @üye`);
        }

        if (!member.voice?.channel) return errorAuto(message, "Bu kullanıcı bir ses kanalında değil.");
        if (member.voice.channelId === kanal.id) return warnAuto(message, "Bu kullanıcı zaten senin kanalında.");

        try {
            await member.voice.setChannel(kanal, `${message.author.tag} çekti`);
        } catch {
            return errorAuto(message, "Kullanıcı taşınamadı. Yetki veya kanal izni eksik olabilir.");
        }

        return successAuto(message, `${member} ${kanal} kanalına çekildi.`);
    }
};
