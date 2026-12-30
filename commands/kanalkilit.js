const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "kilit",
    aliases: ["kanalkilit", "kilitle", "lock"],
    description: "Kanalı kilitler, mesaj yazılamaz.",
    usage: "kilit / kilit #kanal",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const channel = message.mentions.channels.first() || message.channel;
        if (!channel.isTextBased() && !channel.isVoiceBased()) {
            return warnAuto(message, `Kullanım: ${config.prefix}kilit  veya  ${config.prefix}kilit #kanal`);
        }

        try {
            if (channel.isVoiceBased()) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    Connect: false
                });
            } else {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: false,
                    CreatePublicThreads: false,
                    CreatePrivateThreads: false,
                    SendMessagesInThreads: false
                });
            }
            return successAuto(message, `🔒 ${channel} kilitlendi.`);
        } catch (err) {
            console.log("Kanal kilitlenemedi:", err.message);
            return errorAuto(message, "Kanal kilitlenemedi. Yetki eksik olabilir.");
        }
    }
};
