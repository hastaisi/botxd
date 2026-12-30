const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

function canManageRole(message, role) {
    const me = message.guild.members.me;
    if (!me) return "Rolü yönetemiyorum.";
    if (role.managed) return "Bu rol bir entegrasyon rolü, alınamaz.";
    if (role.id === message.guild.id) return "Everyone rolünü alamam.";
    if (role.position >= me.roles.highest.position) return "Bu rol benim rolümden yüksek veya eşit.";
    if (
        role.position >= message.member.roles.highest.position &&
        message.guild.ownerId !== message.author.id
    ) {
        return "Bu rol senin en yüksek rolünden yüksek veya eşit.";
    }
    return null;
}

module.exports = {
    name: "rolal",
    description: "Üyeden rol alır.",
    usage: "rolal @kullanıcı @rol",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);
        const role = message.mentions.roles.first();

        if (!member || !role) {
            return warnAuto(message, `Kullanım: ${config.prefix}rolal @üye @rol`);
        }

        const blocked = canManageRole(message, role);
        if (blocked) return errorAuto(message, blocked);
        if (!member.roles.cache.has(role.id)) return warnAuto(message, "Bu kullanıcıda bu rol yok.");

        await member.roles.remove(role, `${message.author.tag} rol aldı`);
        return successAuto(message, `${member} kullanıcısından ${role} alındı.`);
    }
};
