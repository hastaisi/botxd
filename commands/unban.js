const Discord = require("discord.js");
const config = require("../config.json");
const { Punitives } = require("../schemas/punitives");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { getLogChannel } = require("../utils/setupStore");

module.exports = {
    name: "unban",
    description: "Yasaklı bir kullanıcının yasağını kaldırır.",
    usage: "unban <kullanıcı_id> sebep",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const userId = args[0];
        if (!userId || !/^\d{17,20}$/.test(userId)) {
            return warnAuto(message, `Kullanım: ${config.prefix}unban 123456789012345678 sebep`);
        }

        const sebep = args.slice(1).join(" ");
        if (!sebep) return warnAuto(message, "Lütfen bir sebep belirt.");

        let bannedUser;
        try {
            bannedUser = await message.guild.bans.fetch(userId);
        } catch {
            return errorAuto(message, "Bu kullanıcı sunucuda banlı değil veya ID hatalı.");
        }

        const cezano = await sonrakiCezaNo();
        await Punitives.updateMany(
            { Uye: userId, Tip: "Yasaklanma", Aktif: true },
            { Aktif: false, Kaldiran: message.author.id, Kalkma: new Date() }
        ).catch(() => {});

        await cezaKaydet({
            No: cezano,
            Uye: userId,
            Yetkili: message.author.id,
            Tip: "Yasak Kaldırma",
            Sebep: sebep,
            Aktif: false
        });

        try {
            await bannedUser.user.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("Green")
                        .setDescription(`${message.author} tarafından "${sebep}" sebebiyle yasağın kaldırıldı.`)
                ]
            });
        } catch {
            console.log("Unban DM gönderilemedi.");
        }

        await message.guild.members.unban(userId, `${sebep} (#${cezano}) - ${message.author.tag}`);

        const log = getLogChannel(message.guild, "ban");
        if (log) {
            log.send({
                embeds: [
                    new Discord.EmbedBuilder()
                        .setColor("Green")
                        .setTitle("Yasak Kaldırıldı")
                        .setDescription(
                            `**Kullanıcı:** ${bannedUser.user.tag} (\`${userId}\`)\n` +
                            `**Sebep:** ${sebep}\n` +
                            `**Yetkili:** ${message.author}\n` +
                            `**Tarih:** <t:${Math.floor(Date.now() / 1000)}:F>`
                        )
                        .setFooter({ text: `Ceza No: #${cezano}` })
                ]
            }).catch(() => {});
        }

        return successAuto(message, `${bannedUser.user.tag} kullanıcısının yasağı kaldırıldı. (Ceza No: #${cezano})`);
    }
};
