const { EmbedBuilder } = require("discord.js");
const { errorAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");

module.exports = {
    name: "member",
    description: "Bir üyenin bilgilerini gösterir.",
    usage: "member @kullanıcı / ID",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null) ||
            message.member;

        if (!member) return warnAuto(message, "Üye bulunamadı.");

        const roller = member.roles.cache
            .filter((role) => role.id !== message.guild.id)
            .sort((a, b) => b.position - a.position)
            .map((role) => role.toString())
            .slice(0, 15);

        const embed = new EmbedBuilder()
            .setColor(member.displayHexColor || "#2f3136")
            .setTitle(`${member.user.tag} bilgileri`)
            .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
            .addFields(
                { name: "ID", value: member.id, inline: true },
                { name: "Takma ad", value: member.nickname || "Yok", inline: true },
                { name: "Bot", value: member.user.bot ? "Evet" : "Hayır", inline: true },
                { name: "Hesap", value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
                { name: "Katılım", value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: `Roller (${roller.length})`, value: roller.join(" ") || "Yok" }
            )
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }
};
