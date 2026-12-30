const { EmbedBuilder } = require("discord.js");
const { errorAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");

module.exports = {
    name: "say",
    description: "Sunucu üye ve ses sayısını gösterir.",
    usage: "say",
    async execute(message) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const guild = message.guild;
        const members = guild.members.cache;
        const bots = members.filter((member) => member.user.bot).size;
        const online = members.filter(
            (member) => member.presence && member.presence.status !== "offline"
        ).size;
        const seste = members.filter((member) => member.voice?.channel).size;

        const embed = new EmbedBuilder()
            .setColor("Green")
            .setTitle(`${guild.name} sayım`)
            .setThumbnail(guild.iconURL({ size: 256 }))
            .setDescription(
                `Toplam üye: **${guild.memberCount}**\n` +
                `Bot: **${bots}**\n` +
                `Çevrimiçi: **${online}**\n` +
                `Seste: **${seste}**`
            )
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }
};
