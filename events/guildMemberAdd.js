const { sendSetupChannel, memberEmbed } = require("../utils/memberLog");

module.exports = {
    name: "guildMemberAdd",
    async execute(member) {
        const created = Math.floor(member.user.createdTimestamp / 1000);
        await sendSetupChannel(member.guild, "welcomeChannelId", {
            embeds: [
                memberEmbed(
                    "Green",
                    "📥 Giriş",
                    member,
                    `${member} sunucuya katıldı.\n` +
                    `Hesap: <t:${created}:R>\n` +
                    `Üye sayısı: **${member.guild.memberCount}**`
                )
            ]
        });
    }
};
