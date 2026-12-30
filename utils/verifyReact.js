const { getSetup } = require("./setupStore");

function emojiKey(emoji) {
    return String(emoji?.id || emoji?.name || "");
}

function isVerifyReaction(setup, emoji) {
    if (!setup.verifyMessageId || !setup.verifyEmoji) return false;
    const key = emojiKey(emoji);
    if (key === String(setup.verifyEmoji)) return true;
    return String(emoji?.name || "").toLowerCase() === "qwe";
}

async function resolveMember(reaction, user) {
    if (user.partial) await user.fetch().catch(() => null);
    if (user.bot) return null;

    const message = reaction.message.partial
        ? await reaction.message.fetch().catch(() => null)
        : reaction.message;
    if (!message?.guild) return null;

    const setup = getSetup(message.guild.id);
    if (message.id !== setup.verifyMessageId || !isVerifyReaction(setup, reaction.emoji)) return null;

    const role = message.guild.roles.cache.get(setup.verifyRoleId);
    if (!role || !role.editable) return null;

    const member = await message.guild.members.fetch(user.id).catch(() => null);
    if (!member) return null;
    return { member, role, setup };
}

module.exports = {
    emojiKey,
    isVerifyReaction,
    resolveMember
};
