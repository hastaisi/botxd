const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "hgkanal",
    description: "Giriş ve çıkış kanalını ayarlar veya kaldırır.",
    usage: "hgkanal #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.hgkanal #kanal\` veya \`.hgkanal kaldır\`` +
                (getSetup(message.guild.id).welcomeChannelId ? `\nŞu an: <#${getSetup(message.guild.id).welcomeChannelId}>` : ""),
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
