const Discord = require("discord.js");
const config = require("../config.json");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { getLogChannel } = require("../utils/setupStore");

module.exports = {
    name: "kick",
    description: "Üyeyi sunucudan atar.",
    usage: "kick @kullanıcı / ID sebep",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);

        if (!member) {
            return warnAuto(message, `Kullanım: ${config.prefix}kick @üye sebep`);
        }

        if (member.id === message.client.user.id) return errorAuto(message, "Kendimi atamam.");
        if (member.id === message.author.id) return errorAuto(message, "Kendini atamazsın.");
        if (!member.kickable) return errorAuto(message, "Bu kullanıcıyı atamıyorum.");

        const sebep = args.slice(1).join(" ");
        if (!sebep) return warnAuto(message, "Lütfen bir sebep belirt.");

        const cezano = await sonrakiCezaNo();
        await cezaKaydet({
            No: cezano,
            Uye: member.id,
            Yetkili: message.author.id,
            Tip: "Atılma",
            Sebep: sebep,
            Aktif: false
        });

        if (!member.user.bot) {
            try {
                await member.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("Orange")
                            .setDescription(`${message.author} tarafından "${sebep}" sebebiyle sunucudan atıldın.`)
                    ]
                });
            } catch {
                console.log("Kick DM gönderilemedi.");
            }
        }

        await member.kick(`${sebep} (#${cezano}) - ${message.author.tag}`);

        const log = getLogChannel(message.guild, "ban");
        if (log) {
            log.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("Orange")
                        .setTitle("Kick")
                        .setDescription(
                            `${member.user.tag} (\`${member.id}\`) "${sebep}" sebebiyle atıldı.\nYetkili: ${message.author}`
                        )
                        .setFooter({ text: `Ceza No: #${cezano}` })
                ]
            }).catch(() => {});
        }

        return successAuto(message, `${member.user.tag} "${sebep}" nedeniyle atıldı. (Ceza No: #${cezano})`);
    }
};
