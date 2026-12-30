const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const config = require("../config.json");

function canManageRole(message, role) {
    const me = message.guild.members.me;
    if (!me) return "Rolü yönetemiyorum.";
    if (role.managed) return "Bu rol bir entegrasyon rolü, verilemez.";
    if (role.id === message.guild.id) return "Everyone rolünü veremem.";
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
    name: "rolver",
    description: "Üyeye rol verir.",
    usage: "rolver @kullanıcı @rol",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);
        const role = message.mentions.roles.first();

        if (!member || !role) {
            return warnAuto(message, `Kullanım: ${config.prefix}rolver @üye @rol`);
        }

        const blocked = canManageRole(message, role);
        if (blocked) return errorAuto(message, blocked);
        if (member.roles.cache.has(role.id)) return warnAuto(message, "Bu kullanıcıda bu rol zaten var.");

        await member.roles.add(role, `${message.author.tag} rol verdi`);
        return successAuto(message, `${member} kullanıcısına ${role} verildi.`);
    }
};
