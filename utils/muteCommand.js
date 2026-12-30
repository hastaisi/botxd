const Discord = require("discord.js");
const config = require("../config.json");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { sonrakiCezaNo, cezaKaydet } = require("../utils/ceza");
const { TIP, muteRoleFor, hasMuteType, addMuteType, scheduleUnmute } = require("../utils/muteManager");
const { getLogChannel } = require("../utils/setupStore");
const { parseTime, formatDuration } = require("../utils/time");
const { MUTE_REASONS, findMuteReason, reasonListText } = require("../utils/muteSebepler");

async function applyMute({
    client,
    guild,
    author,
    member,
    type,
    duration,
    durationText,
    sebep,
    title,
    success,
    missingRole,
    already
}) {
    if (!muteRoleFor(guild, type)) {
        return { error: missingRole };
    }
    if (hasMuteType(member, type)) {
        return { error: already };
    }

    const cezano = await sonrakiCezaNo();
    const muteBitis = new Date(Date.now() + duration);

    await addMuteType(member, type, `${sebep} (#${cezano})`);
    await cezaKaydet({
        No: cezano,
        Uye: member.id,
        Yetkili: author.id,
        Tip: TIP[type],
        Sebep: sebep,
        AtilanSure: durationText,
        Bitis: muteBitis,
        Aktif: true
    });

    scheduleUnmute(client, guild, member.id, muteBitis, type);

    const log = getLogChannel(guild, "mute");
    if (log) {
        log.send({
            embeds: [
                new Discord.EmbedBuilder()
                    .setColor("Orange")
                    .setTitle(title)
                    .setDescription(
                        `Kullanıcı: **${member.user.tag}** (\`${member.id}\`)\n` +
                        `Süre: **${formatDuration(duration)}**\n` +
                        (sebep !== "Belirtilmedi" ? `Sebep: **${sebep}**\n` : "") +
                        `Yetkili: ${author}\n` +
                        `Bitiş: <t:${Math.floor(muteBitis.getTime() / 1000)}:F>`
                    )
                    .setFooter({ text: `Ceza No: #${cezano}` })
            ]
        }).catch(() => {});
    }

    return {
        ok: true,
        text: `${member.user.tag} ${formatDuration(duration)} süreyle ${success}. Sebep: **${sebep}** (Ceza No: #${cezano})`
    };
}

function reasonMenu(type, userId) {
    return new Discord.ActionRowBuilder().addComponents(
        new Discord.StringSelectMenuBuilder()
            .setCustomId(`mute:${type}:${userId}`)
            .setPlaceholder("Mute sebebini seç")
            .addOptions(
                MUTE_REASONS.map((reason) => ({
                    label: reason.label,
                    description: formatDuration(reason.duration),
                    value: reason.id
                }))
            )
    );
}

function muteCommand({ name, type, title, missingRole, already, success, description, denySelf, denyBot, denyManage }) {
    return {
        name,
        description: description || success,
        usage: `${name} @kullanıcı sebep`,
        async execute(message, args) {
            if (denyIfNotStaff(message, errorAuto)) return;

            const prefix = message.slashInteraction ? "/" : config.prefix;
            const user = message.mentions.members.first() || await message.guild.members.fetch(args[0]).catch(() => null);
            if (!user) {
                return warnAuto(
                    message,
                    `Kullanım: ${prefix}${name} @üye hakaret\n\n${reasonListText(prefix)}`
                );
            }
            if (user.id === message.author.id) return errorAuto(message, denySelf || "Kendini susturamazsın.");
            if (user.id === message.client.user.id) return errorAuto(message, denyBot || "Kendimi susturamam.");
            if (!user.manageable) return errorAuto(message, denyManage || "Bu kullanıcıyı susturamıyorum.");

            const durationText = args[1];
            if (!durationText) {
                return message.channel.send({
                    embeds: [
                        new Discord.EmbedBuilder()
                            .setColor("Yellow")
                            .setTitle("Mute sebebi seç")
                            .setDescription(`${user} için sebep seç veya yaz:\n\n${reasonListText(prefix)}`)
                    ],
                    components: [reasonMenu(type, user.id)]
                });
            }

            const preset = findMuteReason(durationText);
            const customDuration = parseTime(durationText);

            let duration;
            let sebep;
            let sureYazi;

            if (preset && !customDuration) {
                duration = preset.duration;
                sureYazi = formatDuration(preset.duration);
                const ekstra = args.slice(2).join(" ");
                sebep = ekstra ? `${preset.label} — ${ekstra}` : preset.label;
            } else if (customDuration) {
                duration = customDuration;
                sureYazi = durationText;
                sebep = args.slice(2).join(" ") || "Belirtilmedi";
            } else {
                return errorAuto(
                    message,
                    `Geçerli sebep veya süre gir.\n\n${reasonListText(prefix)}`
                );
            }

            const result = await applyMute({
                client: message.client,
                guild: message.guild,
                author: message.author,
                member: user,
                type,
                duration,
                durationText: sureYazi,
                sebep,
                title,
                success,
                missingRole,
                already
            });

            if (result.error) return errorAuto(message, result.error);
            return successAuto(message, result.text);
        }
    };
}

module.exports = { muteCommand, applyMute };
