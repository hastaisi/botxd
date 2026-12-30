const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup } = require("../utils/setupStore");
const { emojiKey } = require("../utils/verifyReact");
const config = require("../config.json");

module.exports = {
    name: "dogrula",
    description: "Kurallar mesajındaki emojiye tıklayınca kanal görme rolü verir.",
    usage: "dogrula @rol  (kurallar mesajını yanıtla)",
    async execute(message, args) {
        if (denyIfCannotManageStaff(message, errorAuto)) return;

        const repliedId = message.reference?.messageId;
        if (!repliedId) {
            return warnAuto(message, `Kurallar mesajını yanıtlayıp \`${config.prefix}dogrula @rol\` yaz.`);
        }

        const hedef = await message.channel.messages.fetch(repliedId).catch(() => null);
        if (!hedef) return errorAuto(message, "Yanıtlanan mesaj bulunamadı.");

        const role = message.mentions.roles.first();
        if (!role) return warnAuto(message, "Üye rolünü etiketle. Örnek: `.dogrula @Üye`");
        if (role.managed || role.id === message.guild.id) {
            return errorAuto(message, "Bu rol kullanılamaz.");
        }

        const reaction = hedef.reactions.cache.first();
        if (!reaction) {
            return warnAuto(message, "Mesaja önce bir emoji ekle, sonra komutu tekrar yaz.");
        }

        await updateSetup(message.guild.id, {
            verifyChannelId: hedef.channel.id,
            verifyMessageId: hedef.id,
            verifyEmoji: emojiKey(reaction.emoji),
            verifyRoleId: role.id
        });

        return successAuto(
            message,
            `Kurallar bağlandı.\nMesaj: ${hedef.url}\nEmoji: ${reaction.emoji}\nRol: ${role}\nTıklayan bu rolü alır ve kanalları görür.`
        );
    }
};
