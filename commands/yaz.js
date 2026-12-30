const { PermissionsBitField } = require("discord.js");
const { errorAuto, warnAuto } = require("../utils/embed");
const { denyIfMissingPermission } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "yaz",
    description: "Botun sohbete mesaj yazmasını veya yanıtlamasını sağlar.",
    usage: "yaz mesaj  /  bir mesaja yanıtla + yaz mesaj",
    async execute(message, args) {
        if (denyIfMissingPermission(
            message,
            PermissionsBitField.Flags.Administrator,
            errorAuto,
            "Bu komutu sadece yöneticiler kullanabilir."
        )) return;

        const kanal = message.mentions.channels.first();
        const text = kanal ? args.slice(1).join(" ") : args.join(" ");

        if (!text) {
            return warnAuto(
                message,
                `Yazmak için: \`${config.prefix}yaz merhaba\`\nYanıtlamak için: bir mesaja yanıt verip \`${config.prefix}yaz merhaba\` yaz.`
            );
        }

        const hedef = kanal || message.channel;
        if (!hedef.isTextBased()) {
            return warnAuto(message, "Metin kanalı seç.");
        }

        try {
            const repliedId = message.reference?.messageId;
            if (repliedId && hedef.id === message.channel.id) {
                const hedefMesaj = await message.channel.messages.fetch(repliedId).catch(() => null);
                if (hedefMesaj) {
                    await hedefMesaj.reply({ content: text, allowedMentions: { repliedUser: true } });
                    await message.delete().catch(() => {});
                    return;
                }
            }

            await hedef.send(text);
            if (hedef.id === message.channel.id) {
                await message.delete().catch(() => {});
            }
        } catch {
            return errorAuto(message, "Mesaj gönderilemedi. Kanal izni eksik olabilir.");
        }
    }
};
