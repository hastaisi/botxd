const { EmbedBuilder } = require("discord.js");
const { getSetup } = require("./setupStore");

async function sendSetupChannel(guild, key, payload) {
    const setup = getSetup(guild.id);
    const id = key === "welcomeChannelId" || key === "leaveChannelId"
        ? setup.welcomeChannelId || setup.leaveChannelId
        : setup[key];
    if (!id) return false;

    const channel = guild.channels.cache.get(id);
    if (!channel?.isTextBased()) return false;

    await channel.send(payload).catch((err) => {
        console.log(`${key} mesajı gönderilemedi:`, err.message);
    });
    return true;
}

function memberEmbed(color, title, member, extra) {
    return new EmbedBuilder()
        .setColor(color)
        .setTitle(title)
        .setThumbnail(member.user.displayAvatarURL({ size: 256 }))
        .setDescription(extra)
        .setFooter({ text: `${member.user.tag} • ${member.id}` })
        .setTimestamp();
}

module.exports = {
    sendSetupChannel,
    memberEmbed
};
