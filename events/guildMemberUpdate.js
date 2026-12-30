const { sendSetupChannel, memberEmbed } = require("../utils/memberLog");

module.exports = {
    name: "guildMemberUpdate",
    async execute(oldMember, newMember) {
        const wasBoosting = Boolean(oldMember.premiumSince);
        const isBoosting = Boolean(newMember.premiumSince);
        if (wasBoosting === isBoosting) return;

        const count = newMember.guild.premiumSubscriptionCount || 0;

        if (!wasBoosting && isBoosting) {
            await sendSetupChannel(newMember.guild, "boostChannelId", {
                embeds: [
                    memberEmbed(
                        "#f47fff",
                        "🚀 Boost",
                        newMember,
                        `${newMember} sunucuya **boost** bastı.\n` +
                        `Toplam boost: **${count}**`
                    )
                ]
            });
            return;
        }

        await sendSetupChannel(newMember.guild, "boostChannelId", {
            embeds: [
                memberEmbed(
                    "Orange",
                    "💨 Boost bitti",
                    newMember,
                    `${newMember} boostunu çekti.\n` +
                    `Toplam boost: **${count}**`
                )
            ]
        });
    }
};
