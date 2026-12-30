const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "git",
    description: "Üyenin ses kanalına gidersin.",
    usage: "git @kullanıcı / ID",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        if (!message.member.voice?.channel) return warnAuto(message, "Önce bir ses kanalına gir.");

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);

        if (!member) {
            return warnAuto(message, `Kullanım: ${config.prefix}git @üye`);
        }

        const kanal = member.voice?.channel;
        if (!kanal) return errorAuto(message, "Bu kullanıcı bir ses kanalında değil.");
        if (message.member.voice.channelId === kanal.id) return warnAuto(message, "Zaten aynı kanaldasınız.");

        try {
            await message.member.voice.setChannel(kanal, `${message.author.tag} gitti`);
        } catch {
            return errorAuto(message, "Kanala gidilemedi. Yetki veya kanal izni eksik olabilir.");
        }

        return successAuto(message, `${kanal} kanalına gidildi.`);
    }
};
