const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "aç",
    aliases: ["kanalaç", "kanalac", "ac", "unlock", "kilitaç"],
    description: "Kanal kilidini açar.",
    usage: "aç / aç #kanal",
    async execute(message) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const channel = message.mentions.channels.first() || message.channel;
        if (!channel.isTextBased() && !channel.isVoiceBased()) {
            return warnAuto(message, `Kullanım: ${config.prefix}aç  veya  ${config.prefix}aç #kanal`);
        }

        try {
            if (channel.isVoiceBased()) {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    Connect: null
                });
            } else {
                await channel.permissionOverwrites.edit(message.guild.roles.everyone, {
                    SendMessages: null,
                    CreatePublicThreads: null,
                    CreatePrivateThreads: null,
                    SendMessagesInThreads: null
                });
            }
            return successAuto(message, `🔓 ${channel} kilidi açıldı.`);
        } catch (err) {
            console.log("Kanal açılamadı:", err.message);
            return errorAuto(message, "Kanal açılamadı. Yetki eksik olabilir.");
        }
    }
};
