const Discord = require("discord.js");
const config = require("../config.json");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { getLogChannel } = require("../utils/setupStore");
const { recordSlashBan } = require("../utils/slashBanGuard");

module.exports = {
    name: "ban",
    description: "Bir kullanıcıyı sunucudan yasaklar.",
    usage: "ban @kullanıcı / ID sebep",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        if (!args[0]) {
            return warnAuto(message, `Kullanım: ${config.prefix}ban @üye sebep`);
        }

        const member =
            message.mentions.members.first() ||
            await message.guild.members.fetch(args[0]).catch(() => null);

        if (!member) {
            return warnAuto(message, `Kullanıcı bulunamadı. Örnek: ${config.prefix}ban @üye sebep`);
        }

        if (member.id === message.client.user.id) return errorAuto(message, "Kendimi banlayamam.");
        if (message.author.id === member.id) return errorAuto(message, "Kendini banlayamazsın.");
        if (!member.bannable) return errorAuto(message, "Bu kullanıcıyı banlayamıyorum.");

        const sebep = args.slice(1).join(" ");
        if (!sebep) return warnAuto(message, "Lütfen bir sebep belirt.");

        const cezano = await sonrakiCezaNo();
        await cezaKaydet({
            No: cezano,
            Uye: member.id,
            Yetkili: message.author.id,
            Tip: "Yasaklanma",
            Sebep: sebep
        });

        if (!member.user.bot) {
            try {
                await member.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("Red")
                            .setDescription(`${message.author} tarafından "${sebep}" sebebiyle sunucudan yasaklandın.`)
                    ]
                });
            } catch {
                console.log("Ban DM gönderilemedi.");
            }
        }

        await member.ban({ reason: `${sebep} (#${cezano}) - ${message.author.tag}` });

        const log = getLogChannel(message.guild, "ban");
        if (log) {
            log.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("Red")
                        .setTitle("Ban")
                        .setDescription(
                            `${member} (\`${member.id}\`) "${sebep}" sebebiyle banlandı.\nYetkili: ${message.author}\nTarih: <t:${Math.floor(Date.now() / 1000)}:F>`
                        )
                        .setFooter({ text: `Ceza No: #${cezano}` })
                ]
            }).catch(() => {});
        }

        const stripped = await recordSlashBan(message.member);
        const text = `${member} "${sebep}" nedeniyle yasaklandı. (Ceza No: #${cezano})`;
        if (stripped) {
            return successAuto(message, `${text}\nArt arda 5 ban olduğu için ${message.member} rollerin alındı.`);
        }
        return successAuto(message, text);
    }
};
