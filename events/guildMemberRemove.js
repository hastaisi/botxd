const { sendSetupChannel, memberEmbed } = require("../utils/memberLog");

module.exports = {
    name: "guildMemberRemove",
    async execute(member) {
        await sendSetupChannel(member.guild, "welcomeChannelId", {
            embeds: [
                memberEmbed(
                    "Red",
                    "📤 Çıkış",
                    member,
                    `**${member.user.tag}** sunucudan ayrıldı.\n` +
                    `Üye sayısı: **${member.guild.memberCount}**`
                )
            ]
        });
    }
};
