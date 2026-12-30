const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "boostkanal",
    description: "Boost kanalını ayarlar veya kaldırır.",
    usage: "boostkanal #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.boostkanal #kanal\` veya \`.boostkanal kaldır\`` +
                (getSetup(message.guild.id).boostChannelId ? `\nŞu an: <#${getSetup(message.guild.id).boostChannelId}>` : ""),
            invalid: "Metin kanalı etiketle.",
            cleared: "Boost kanalı kaldırıldı.",
            clear: () => updateSetup(message.guild.id, { boostChannelId: null }),
            async resolve(msg) {
                if (!msg.mentions.channels.size && !args.length) return "missing";
                const channel = msg.mentions.channels.first() || msg.channel;
                if (!channel.isTextBased()) return "invalid";
                return channel;
            },
            save: (channel) => updateSetup(message.guild.id, { boostChannelId: channel.id }),
            saved: (channel) => `Boost kanalı: ${channel}`
        });
    }
};
