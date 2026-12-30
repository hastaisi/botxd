const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "mutelog",
    description: "Mute log kanalını ayarlar veya kaldırır.",
    usage: "mutelog #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.mutelog #kanal\` veya \`.mutelog kaldır\`` +
                (getSetup(message.guild.id).mutelog ? `\nŞu an: <#${getSetup(message.guild.id).mutelog}>` : ""),
            invalid: "Metin kanalı etiketle.",
            cleared: "Mute log kanalı kaldırıldı.",
            clear: () => updateSetup(message.guild.id, { mutelog: null }),
            async resolve(msg) {
                if (!msg.mentions.channels.size && !args.length) return "missing";
                const channel = msg.mentions.channels.first() || msg.channel;
                if (!channel.isTextBased()) return "invalid";
                return channel;
            },
            save: (channel) => updateSetup(message.guild.id, { mutelog: channel.id }),
            saved: (channel) => `Mute log kanalı: ${channel}`
        });
    }
};
