const { PermissionsBitField } = require("discord.js");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff, denyIfMissingPermission } = require("../utils/staff");
const config = require("../config.json");

module.exports = {
    name: "emojiekle",
    aliases: ["emoji"],
    description: "Sunucuya özel emoji ekler.",
    usage: "emojiekle isim + görsel",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;
        if (denyIfMissingPermission(
            message,
            PermissionsBitField.Flags.ManageEmojisAndStickers,
            errorAuto,
            "Emoji eklemek için Emojileri Yönet yetkin olmalı."
        )) return;

        const name = (args[0] || "").replace(/[^a-zA-Z0-9_]/g, "");
        if (name.length < 2 || name.length > 32) {
            return warnAuto(message, `Kullanım: ${config.prefix}emojiekle isim  ve yanına bir görsel ekle.`);
        }

        const image =
            message.attachments.find((item) => item.contentType?.startsWith("image/")) ||
            (message.reference?.messageId
                ? (await message.channel.messages.fetch(message.reference.messageId).catch(() => null))
                    ?.attachments.find((item) => item.contentType?.startsWith("image/"))
                : null);

        if (!image) {
            return warnAuto(message, "Bir görsel ekle veya görselli bir mesajı yanıtla.");
        }

        try {
            const emoji = await message.guild.emojis.create({
                attachment: image.url,
                name
            });
            return successAuto(message, `Emoji eklendi: ${emoji}  \`:${emoji.name}:\``);
        } catch (err) {
            console.log("Emoji eklenemedi:", err.message);
            return errorAuto(message, "Emoji eklenemedi. Boyut, slot veya yetki sınırı olabilir.");
        }
    }
};
