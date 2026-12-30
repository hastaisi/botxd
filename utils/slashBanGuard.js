const { EmbedBuilder } = require("discord.js");
const { hasAdministrator, hasSlashRole } = require("./roleGuard");
const { getLogChannel } = require("./setupStore");

const LIMIT = 5;
const WINDOW_MS = 3 * 60 * 1000;
const recentBans = new Map();

function banKey(member) {
    return `${member.guild.id}:${member.id}`;
}

async function stripStaffRoles(member, reason) {
    await member.fetch().catch(() => {});
    const roles = member.roles.cache.filter(
        (role) => role.editable && !role.managed && role.id !== member.guild.id
    );
    if (!roles.size) return false;
    await member.roles.remove(roles, reason);
    return true;
}

async function notifyStrip(member, reason) {
    const log = getLogChannel(member.guild, "ban");
    if (!log) return;
    await log.send({
        embeds: [
            new EmbedBuilder()
                .setColor("Red")
                .setTitle("Yetki çekildi")
                .setDescription(
                    `${member} (\`${member.id}\`) art arda **${LIMIT}** kişi banladığı için rolleri alındı.\n${reason}`
                )
                .setTimestamp()
        ]
    }).catch(() => {});
}

async function recordSlashBan(member) {
    if (!member || !member.guild) return false;
    if (hasAdministrator(member)) return false;
    if (!hasSlashRole(member)) return false;

    const key = banKey(member);
    const now = Date.now();
    const stamps = (recentBans.get(key) || []).filter((time) => now - time < WINDOW_MS);
    stamps.push(now);
    recentBans.set(key, stamps);

    if (stamps.length < LIMIT) return false;

    recentBans.delete(key);
    const reason = "art arda 5 ban, / yetkisi çekildi";
    const stripped = await stripStaffRoles(member, reason);
    if (stripped) await notifyStrip(member, reason);
    return stripped;
}

module.exports = {
    recordSlashBan,
    LIMIT
};
