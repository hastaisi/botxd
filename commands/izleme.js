const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { runSetupCommand } = require("../utils/setupCommand");

module.exports = {
    name: "izleme",
    description: "İzleme kanalını ayarlar veya kaldırır.",
    usage: "izleme #kanal / kaldır",
    async execute(message, args) {
        await runSetupCommand(message, args, {
            deny: denyIfCannotManageStaff,
            usage: `Kullanım: \`.izleme #kanal\` veya \`.izleme kaldır\`` +
                (getSetup(message.guild.id).watchChannelId ? `\nŞu an: <#${getSetup(message.guild.id).watchChannelId}>` : ""),
            invalid: "Metin kanalı etiketle.",
            cleared: "İzleme kanalı kaldırıldı.",
            clear: () => updateSetup(message.guild.id, { watchChannelId: null }),
            async resolve(msg) {
                if (!msg.mentions.channels.size && !args.length) return "missing";
                const channel = msg.mentions.channels.first() || msg.channel;
                if (!channel.isTextBased()) return "invalid";
                return channel;
            },
            save: (channel) => updateSetup(message.guild.id, { watchChannelId: channel.id }),
            saved: (channel) => `İzleme kanalı: ${channel}`
        });
    }
};
