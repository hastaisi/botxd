const { PermissionsBitField } = require("discord.js");
const config = require("../config.json");
const { getStaff } = require("./staffStore");

function ownerIds(client) {
    const fromConfig = (config.owners || []).map(String);
    const fromClient = client?.botOwners || [];
    return [...new Set([...fromConfig, ...fromClient])];
}

function isBotOwner(member) {
    return ownerIds(member.client).includes(member.id);
}

function isGuildOwner(member) {
    return member?.id === member.guild?.ownerId;
}

function hasStaffAccess(member) {
    if (!member || !member.guild) return false;
    if (isBotOwner(member)) return true;
    if (isGuildOwner(member)) return true;
    if (member.permissions.has(PermissionsBitField.Flags.Administrator)) return true;

    const staff = getStaff(member.guild.id);
    if (staff.users.includes(member.id)) return true;
    if (!staff.roles.length && !staff.users.length) return false;
    return member.roles.cache.some((role) => staff.roles.includes(role.id));
}

function canManageStaff(member) {
    if (!member || !member.guild) return false;
    if (isBotOwner(member)) return true;
    return isGuildOwner(member) || member.permissions.has(PermissionsBitField.Flags.Administrator);
}

function denyIfNotStaff(message, errorAuto) {
    if (!message.guild) return true;

    if (!hasStaffAccess(message.member)) {
        errorAuto(message, "Bu komutu kullanamazsın.");
        return true;
    }

    return false;
}

function denyIfCannotManageStaff(message, errorAuto) {
    if (!message.guild) return true;

    if (!canManageStaff(message.member)) {
        errorAuto(message, "Komut yetkisi vermek için bot sahibi, sunucu sahibi veya yönetici olmalısın.");
        return true;
    }

    return false;
}

function denyIfMissingPermission(message, permission, errorAuto, text) {
    if (!message.member.permissions.has(permission)) {
        errorAuto(message, text || "Bu komutu kullanmak için yetkin yok!");
        return true;
    }

    return false;
}

module.exports = {
    hasStaffAccess,
    canManageStaff,
    denyIfNotStaff,
    denyIfCannotManageStaff,
    denyIfMissingPermission
};
