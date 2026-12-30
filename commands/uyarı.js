const Discord = require("discord.js");
const config = require("../config.json");
const { Punitives } = require("../schemas/punitives");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { getLogChannel } = require("../utils/setupStore");

module.exports = {
    name: "uyarı",
    description: "Üyeye uyarı verir ve sicile işler.",
    usage: "uyarı @kullanıcı / ID sebep",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);

        if (!member) {
            return warnAuto(message, `Kullanım: ${config.prefix}uyarı @üye sebep`);
        }

        if (member.id === message.client.user.id) return errorAuto(message, "Kendime uyarı veremem.");
        if (member.id === message.author.id) return errorAuto(message, "Kendine uyarı veremezsin.");

        const sebep = args.slice(1).join(" ");
        if (!sebep) return warnAuto(message, "Lütfen bir sebep belirt.");

        const cezano = await sonrakiCezaNo();
        await cezaKaydet({
            No: cezano,
            Uye: member.id,
            Yetkili: message.author.id,
            Tip: "Uyarı",
            Sebep: sebep,
            Aktif: true
        });

        const uyariSayisi = await Punitives.countDocuments({ Uye: member.id, Tip: "Uyarı" });

        if (!member.user.bot) {
            try {
                await member.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("Yellow")
                            .setDescription(`${message.author} tarafından "${sebep}" sebebiyle uyarıldın. Toplam uyarı: **${uyariSayisi}**`)
                    ]
                });
            } catch {
                console.log("Uyarı DM gönderilemedi.");
            }
        }

        const log = getLogChannel(message.guild, "mute");
        if (log) {
            log.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("Yellow")
                        .setTitle("Uyarı")
                        .setDescription(
                            `${member} (\`${member.id}\`) uyarıldı.\nSebep: **${sebep}**\nYetkili: ${message.author}\nToplam uyarı: **${uyariSayisi}**`
                        )
                        .setFooter({ text: `Ceza No: #${cezano}` })
                ]
            }).catch(() => {});
        }

        return successAuto(
            message,
            `${member} uyarıldı. Sebep: "${sebep}" · Toplam uyarı: **${uyariSayisi}** (Ceza No: #${cezano})`
        );
    }
};
