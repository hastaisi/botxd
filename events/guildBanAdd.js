const { AuditLogEvent } = require("discord.js");
const { recordSlashBan } = require("../utils/slashBanGuard");

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

module.exports = {
    name: "guildBanAdd",
    async execute(ban) {
        if (!ban.guild) return;

        await sleep(900);
        const logs = await ban.guild.fetchAuditLogs({
            type: AuditLogEvent.MemberBanAdd,
            limit: 6
        }).catch(() => null);
        if (!logs) return;

        const entry = logs.entries.find((item) => item.target?.id === ban.user.id);
        if (!entry?.executor || entry.executor.bot) return;

        const member = await ban.guild.members.fetch(entry.executor.id).catch(() => null);
        await recordSlashBan(member);
    }
};
