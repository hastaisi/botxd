const { hasAdministrator, hasSlashRole, findRoleDeleteExecutor, restoreDeletedRole } = require("../utils/roleGuard");

module.exports = {
    name: "roleDelete",
    async execute(role) {
        if (!role.guild || role.managed) return;

        const executor = await findRoleDeleteExecutor(role.guild, role.id);
        if (!executor || executor.user.bot) return;
        if (hasAdministrator(executor)) return;
        if (!hasSlashRole(executor) && role.name !== "/") return;

        await restoreDeletedRole(role, `${executor.user.tag} / rolüyle rol silemez, geri yüklendi`);
    }
};
