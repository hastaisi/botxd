const { AuditLogEvent, PermissionsBitField } = require("discord.js");
const { getSetup, updateSetup } = require("./setupStore");
const { getStaff, addStaff, removeStaff } = require("./staffStore");

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function hasAdministrator(member) {
    return Boolean(member?.permissions.has(PermissionsBitField.Flags.Administrator));
}

function hasSlashRole(member) {
    return Boolean(member?.roles.cache.some((role) => role.name === "/"));
}

async function findRoleDeleteExecutor(guild, roleId) {
    await sleep(900);
    const logs = await guild.fetchAuditLogs({
        type: AuditLogEvent.RoleDelete,
        limit: 6
    }).catch(() => null);
    if (!logs) return null;

    const entry = logs.entries.find((item) => item.target?.id === roleId);
    if (!entry?.executor) return null;
    return guild.members.fetch(entry.executor.id).catch(() => null);
}

async function restoreSetupIds(guildId, oldId, newId) {
    const setup = getSetup(guildId);
    const next = {};
    for (const key of ["muteRoleId", "chatMuteRoleId", "voiceMuteRoleId", "verifyRoleId"]) {
        if (setup[key] === oldId) next[key] = newId;
    }
    if (Object.keys(next).length) {
        await updateSetup(guildId, next);
    }

    const staff = getStaff(guildId);
    if (staff.roles.includes(oldId)) {
        await addStaff(guildId, { roleIds: [newId] });
        await removeStaff(guildId, { roleIds: [oldId] });
    }
}

async function restoreDeletedRole(role, reason) {
    const created = await role.guild.roles.create({
        name: role.name,
        color: role.color,
        hoist: role.hoist,
        permissions: role.permissions,
        mentionable: role.mentionable,
        reason
    });

    try {
        await created.setPosition(role.rawPosition || role.position);
    } catch {
        // pozisyon her zaman oturmayabilir
    }

    for (const memberId of role.members.keys()) {
        const member = await role.guild.members.fetch(memberId).catch(() => null);
        if (member) {
            await member.roles.add(created, reason).catch(() => {});
        }
    }

    await restoreSetupIds(role.guild.id, role.id, created.id);
    return created;
}

module.exports = {
    hasAdministrator,
    hasSlashRole,
    findRoleDeleteExecutor,
    restoreDeletedRole
};
