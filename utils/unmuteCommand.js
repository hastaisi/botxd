const Discord = require("discord.js");
const config = require("../config.json");
const { Punitives } = require("../schemas/punitives");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { TIP, hasMuteType, removeMuteType, clearMuteTimeout } = require("../utils/muteManager");
const { getLogChannel } = require("../utils/setupStore");

function unmuteCommand({ name, type, title, notMuted, success }) {
    return {
        name,
        description: success,
        usage: `${name} @kullanıcı sebep`,
        async execute(message, args) {
            if (denyIfNotStaff(message, errorAuto)) return;

            const user = message.mentions.members.first() || await message.guild.members.fetch(args[0]).catch(() => null);
            if (!user) return warnAuto(message, `Kullanım: ${config.prefix}${name} @kullanıcı sebep`);

            const sebep = args.slice(1).join(" ");
            if (!sebep) return warnAuto(message, "Lütfen bir sebep belirt.");

            if (!hasMuteType(user, type)) {
                return errorAuto(message, notMuted);
            }

            const cezano = await sonrakiCezaNo();
            await Punitives.updateMany(
                { Uye: user.id, Tip: TIP[type], Aktif: true },
                { Aktif: false, Kaldiran: message.author.id, Kalkma: new Date() }
            ).catch(() => {});

            await cezaKaydet({
                No: cezano,
                Uye: user.id,
                Yetkili: message.author.id,
                Tip: type === "voice" ? "VoiceUnmute" : "Unmute",
                Sebep: sebep,
                Aktif: false
            });

            clearMuteTimeout(message.client, user.id, type);
            await removeMuteType(message.guild, user.id, type, `${sebep} (#${cezano}) - ${message.author.tag}`);

            if (!user.user.bot) {
                try {
                    await user.send({
                        embeds: [
                            new Discord.EmbedBuilder()
                                .setColor("Green")
                                .setDescription(`${message.author} tarafından "${sebep}" sebebiyle ${success}.`)
                        ]
                    });
                } catch {
                    console.log("Unmute DM gönderilemedi.");
                }
            }

            const log = getLogChannel(message.guild, "mute");
            if (log) {
                log.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("Green")
                            .setTitle(title)
                            .setDescription(
                                `Kullanıcı: **${user.user.tag}** (\`${user.id}\`)\n` +
                                `Sebep: **${sebep}**\n` +
                                `Yetkili: ${message.author}\n` +
                                `Tarih: <t:${Math.floor(Date.now() / 1000)}:F>`
                            )
                            .setFooter({ text: `Ceza No: #${cezano}` })
                    ]
                }).catch(() => {});
            }

            return successAuto(message, `${user.user.tag} ${success}. (Ceza No: #${cezano})`);
        }
    };
}

module.exports = { unmuteCommand };
