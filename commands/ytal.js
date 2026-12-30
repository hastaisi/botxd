const { errorStay, successStay, warnStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { removeStaff } = require("../utils/staffStore");

module.exports = {
    name: "ytal",
    description: "Etiketlenen kişi veya rollerin bot komut yetkisini alır.",
    usage: "ytal @kişi / @rol",
    async execute(message) {
        if (denyIfCannotManageStaff(message, errorStay)) return;

        const users = [...message.mentions.users.values()];
        const roles = [...message.mentions.roles.values()];

        if (!users.length && !roles.length) {
            return warnStay(message, "Yetki almak için kişi veya rol etiketle. Örnek: `.ytal @üye @yetkili`");
        }

        const result = await removeStaff(message.guild.id, {
            userIds: users.map((user) => user.id),
            roleIds: roles.map((role) => role.id)
        });

        const lines = [];
        if (result.removed.users.length) {
            lines.push(`Kişiler: ${result.removed.users.map((id) => `<@${id}>`).join(" ")}`);
        }
        if (result.removed.roles.length) {
            lines.push(`Roller: ${result.removed.roles.map((id) => `<@&${id}>`).join(" ")}`);
        }

        if (!lines.length) {
            return warnStay(message, "Etiketlenenlerin kayıtlı komut yetkisi yok.");
        }

        return successStay(message, `Komut yetkisi alındı.\n${lines.join("\n")}`);
    }
};
