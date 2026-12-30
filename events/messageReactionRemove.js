const { resolveMember } = require("../utils/verifyReact");

module.exports = {
    name: "messageReactionRemove",
    async execute(reaction, user) {
        if (reaction.partial) await reaction.fetch().catch(() => null);
        const resolved = await resolveMember(reaction, user);
        if (!resolved) return;
        try {
            await resolved.member.roles.remove(resolved.role, "Kurallar emojisi kaldırıldı");
        } catch (err) {
            console.error("Kurallar rolü alınamadı:", resolved.member.id, err.message);
        }
    }
};
