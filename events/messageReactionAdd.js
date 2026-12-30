const { resolveMember } = require("../utils/verifyReact");
const { giveVerifyRole } = require("../utils/verifySync");

module.exports = {
    name: "messageReactionAdd",
    async execute(reaction, user) {
        if (reaction.partial) await reaction.fetch().catch(() => null);
        const resolved = await resolveMember(reaction, user);
        if (!resolved) return;
        try {
            await giveVerifyRole(resolved.member.guild, user.id);
        } catch (err) {
            console.error("Kurallar rolü verilemedi:", user.id, err.message);
        }
    }
};
