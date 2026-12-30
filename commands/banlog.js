const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "banlog",
    description: "Ban log kanalını ayarlar veya kaldırır.",
    usage: "banlog #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.banlog #kanal\` veya \`.banlog kaldır\`` +
                (getSetup(message.guild.id).banlog ? `\nŞu an: <#${getSetup(message.guild.id).banlog}>` : ""),
            invalid: "Metin kanalı etiketle.",
            cleared: "Ban log kanalı kaldırıldı.",
            clear: () => updateSetup(message.guild.id, { banlog: null }),
            async resolve(msg) {
                if (!msg.mentions.channels.size && !args.length) return "missing";
                const channel = msg.mentions.channels.first() || msg.channel;
                if (!channel.isTextBased()) return "invalid";
                return channel;
            },
            save: (channel) => updateSetup(message.guild.id, { banlog: channel.id }),
            saved: (channel) => `Ban log kanalı: ${channel}`
        });
    }
};
