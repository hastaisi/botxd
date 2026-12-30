const { errorStay, successStay, warnStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { addStaff } = require("../utils/staffStore");

module.exports = {
    name: "yt",
    description: "Etiketlenen kişilere veya rollere bot komut yetkisi verir.",
    usage: "yt @kişi / @rol",
    async execute(message) {
        if (denyIfCannotManageStaff(message, errorStay)) return;

        const users = [...message.mentions.users.values()].filter((user) => !user.bot);
        const roles = [...message.mentions.roles.values()];

        if (!users.length && !roles.length) {
            return warnStay(message, "Komut yetkisi vermek için kişi veya rol etiketle. Örnek: `.yt @üye @yetkili`");
        }

        const result = await addStaff(message.guild.id, {
            userIds: users.map((user) => user.id),
            roleIds: roles.map((role) => role.id)
        });

        const lines = [];
        if (result.added.users.length) {
            lines.push(`Kişiler: ${result.added.users.map((id) => `<@${id}>`).join(" ")}`);
        }
        if (result.added.roles.length) {
            lines.push(`Roller: ${result.added.roles.map((id) => `<@&${id}>`).join(" ")}`);
        }

        if (!lines.length) {
            return warnStay(message, "Etiketlenenlerin hepsinde zaten komut yetkisi var.");
        }

        return successStay(message, `Komut yetkisi verildi.\n${lines.join("\n")}`);
    }
};
