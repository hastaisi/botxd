const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "cikiskanal",
    description: "Giriş ve çıkış kanalını ayarlar veya kaldırır.",
    usage: "cikiskanal #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.cikiskanal #kanal\` veya \`.cikiskanal kaldır\`` +
                (getSetup(message.guild.id).welcomeChannelId || getSetup(message.guild.id).leaveChannelId
                    ? `\nŞu an: <#${getSetup(message.guild.id).welcomeChannelId || getSetup(message.guild.id).leaveChannelId}>`
                    : ""),
            invalid: "Metin kanalı etiketle.",
            cleared: "Giriş ve çıkış kanalı kaldırıldı.",
            clear: () => updateSetup(message.guild.id, { welcomeChannelId: null }),
            async resolve(msg) {
                if (!msg.mentions.channels.size && !args.length) return "missing";
                const channel = msg.mentions.channels.first() || msg.channel;
                if (!channel.isTextBased()) return "invalid";
                return channel;
            },
            save: (channel) => updateSetup(message.guild.id, { welcomeChannelId: channel.id }),
            saved: (channel) => `Giriş ve çıkış kanalı: ${channel}`
        });
    }
};
