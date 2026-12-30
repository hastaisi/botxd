const { EmbedBuilder } = require("discord.js");
const { Punitives } = require("../schemas/punitives");
const { errorAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { formatDuration } = require("../utils/time");

const TIP_LABEL = {
    Yasaklanma: "Ban",
    Mute: "Chat Mute",
    VoiceMute: "Ses Mute",
    Unmute: "Unmute",
    VoiceUnmute: "Ses Unmute",
    Uyarı: "Uyarı",
    Atılma: "Kick",
    "Yasak Kaldırma": "Unban"
};

module.exports = {
    name: "sicil",
    description: "Üyenin ceza geçmişini gösterir.",
    usage: "sicil @kullanıcı / ID",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const target =
            message.mentions.users.first() ||
            await message.client.users.fetch(args[0]).catch(() => null) ||
            message.author;

        const kayitlar = await Punitives.find({ Uye: target.id }).sort({ No: -1 }).limit(12).lean();
        if (!kayitlar.length) {
            return warnAuto(message, `${target.tag} için ceza kaydı yok.`);
        }

        const toplam = await Punitives.countDocuments({ Uye: target.id });
        const aktif = await Punitives.countDocuments({ Uye: target.id, Aktif: true });

        const satirlar = kayitlar.map((kayit) => {
            const tip = TIP_LABEL[kayit.Tip] || kayit.Tip;
            const durum = kayit.Aktif ? "Aktif" : "Kapalı";
            const tarih = kayit.Tarih ? `<t:${Math.floor(new Date(kayit.Tarih).getTime() / 1000)}:R>` : "-";
            const sure = kayit.AtilanSure || (kayit.Bitis && kayit.Tarih
                ? formatDuration(new Date(kayit.Bitis).getTime() - new Date(kayit.Tarih).getTime())
                : "-");
            const sebep = kayit.Sebep || "Belirtilmedi";

            return (
                `**#${kayit.No}** ${tip} · ${durum}\n` +
                `Yetkili: <@${kayit.Yetkili}> · ${tarih}\n` +
                `Süre: ${sure} · Sebep: ${sebep}`
            );
        });

        const embed = new EmbedBuilder()
            .setColor(aktif ? "Orange" : "Green")
            .setTitle(`${target.tag} sicili`)
            .setThumbnail(target.displayAvatarURL({ size: 256 }))
            .setDescription(satirlar.join("\n\n"))
            .setFooter({ text: `Toplam ${toplam} kayıt · ${aktif} aktif` })
            .setTimestamp();

        return message.channel.send({ embeds: [embed] });
    }
};
