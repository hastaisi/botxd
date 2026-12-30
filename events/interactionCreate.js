const { canManageStaff, hasStaffAccess } = require("../utils/staff");
const { updateSetup } = require("../utils/setupStore");
const { setStaffRoles, setStaffUsers } = require("../utils/staffStore");
const { applyMuteOverwrites } = require("../utils/muteManager");
const { CATEGORIES, buildMain, buildCategory } = require("../utils/setupPanel");
const { applyMute } = require("../utils/muteCommand");
const { findMuteReason } = require("../utils/muteSebepler");
const { formatDuration } = require("../utils/time");
const { handleSlashCommand } = require("../utils/slash");

function categoryForField(key) {
    return CATEGORIES.find((category) => category.fields.some((field) => field.key === key));
}

async function clearField(guildId, key) {
    if (key === "staffRoles") {
        await setStaffRoles(guildId, []);
        return;
    }
    if (key === "staffUsers") {
        await setStaffUsers(guildId, []);
        return;
    }
    await updateSetup(guildId, { [key]: null });
}

module.exports = {
    name: "interactionCreate",
    async execute(interaction) {
        if (interaction.isChatInputCommand()) {
            await handleSlashCommand(interaction);
            return;
        }

        if (!interaction.inGuild()) return;

        if (interaction.isStringSelectMenu() && interaction.customId.startsWith("mute:")) {
            if (!hasStaffAccess(interaction.member)) {
                return interaction.reply({
                    content: "Bu menüyü kullanamazsın.",
                    ephemeral: true
                });
            }

            const [, type, userId] = interaction.customId.split(":");
            const reason = findMuteReason(interaction.values[0]);
            if (!reason || (type !== "chat" && type !== "voice")) {
                return interaction.reply({ content: "Geçersiz mute seçimi.", ephemeral: true });
            }

            const member = await interaction.guild.members.fetch(userId).catch(() => null);
            if (!member) {
                return interaction.update({ content: "Üye bulunamadı.", embeds: [], components: [] });
            }
            if (!member.manageable) {
                return interaction.update({ content: "Bu kullanıcıyı susturamıyorum.", embeds: [], components: [] });
            }

            const meta = type === "voice"
                ? {
                    title: "Ses Mute",
                    success: "ses mutelendi",
                    missingRole: "Ses mute rolü ayarlı değil. `/setup` → Roller veya `/sesmuterol`",
                    already: "Bu kullanıcı zaten ses muteli."
                }
                : {
                    title: "Chat Mute",
                    success: "chat mutelendi",
                    missingRole: "Chat mute rolü ayarlı değil. `/setup` → Roller veya `/chatmuterol`",
                    already: "Bu kullanıcı zaten chat muteli."
                };

            const result = await applyMute({
                client: interaction.client,
                guild: interaction.guild,
                author: interaction.user,
                member,
                type,
                duration: reason.duration,
                durationText: formatDuration(reason.duration),
                sebep: reason.label,
                ...meta
            });

            if (result.error) {
                return interaction.update({ content: result.error, embeds: [], components: [] });
            }

            return interaction.update({ content: result.text, embeds: [], components: [] });
        }

        if (!interaction.customId?.startsWith("setup:")) return;

        if (!canManageStaff(interaction.member)) {
            return interaction.reply({
                content: "Bu paneli yalnızca bot sahibi, sunucu sahibi veya yönetici kullanabilir.",
                ephemeral: true
            });
        }

        try {
            if (interaction.isButton() && interaction.customId === "setup:main") {
                await interaction.update(buildMain(interaction.guild));
                return;
            }

            if (interaction.isButton() && interaction.customId.startsWith("setup:clear:")) {
                const key = interaction.customId.split(":")[2];
                await clearField(interaction.guild.id, key);
                const category = categoryForField(key);
                await interaction.update(buildCategory(interaction.guild, category?.id));
                return;
            }

            if (interaction.isButton() && interaction.customId.startsWith("setup:clearcat:")) {
                const categoryId = interaction.customId.split(":")[2];
                const category = CATEGORIES.find((item) => item.id === categoryId);
                if (category) {
                    for (const field of category.fields) {
                        await clearField(interaction.guild.id, field.key);
                    }
                }
                await interaction.update(buildCategory(interaction.guild, categoryId));
                return;
            }

            if (interaction.isButton() && interaction.customId.startsWith("setup:cat:")) {
                const categoryId = interaction.customId.split(":")[2];
                await interaction.update(buildCategory(interaction.guild, categoryId));
                return;
            }

            if (interaction.isRoleSelectMenu() || interaction.isChannelSelectMenu() || interaction.isUserSelectMenu()) {
                const key = interaction.customId.split(":")[2];
                const values = interaction.values || [];

                if (key === "staffRoles") {
                    await setStaffRoles(interaction.guild.id, values);
                } else if (key === "staffUsers") {
                    await setStaffUsers(interaction.guild.id, values);
                } else {
                    await updateSetup(interaction.guild.id, { [key]: values[0] || null });
                }

                const category = categoryForField(key);
                await interaction.update(buildCategory(interaction.guild, category?.id));

                const selected = values[0];
                if (selected && (key === "chatMuteRoleId" || key === "voiceMuteRoleId")) {
                    const role = interaction.guild.roles.cache.get(selected);
                    if (role) {
                        applyMuteOverwrites(
                            interaction.guild,
                            role,
                            key === "voiceMuteRoleId" ? "voice" : "chat"
                        ).catch((err) => console.log("Mute overwrite uygulanamadı:", err.message));
                    }
                }
            }
        } catch (err) {
            if (err.code === 10062) {
                console.log("Setup etkileşimi zaman aşımına uğradı, yeni /setup kullan.");
                return;
            }
            console.error("Setup paneli hatası:", err);
            if (interaction.replied || interaction.deferred) return;
            await interaction.reply({
                content: "Panel güncellenirken bir hata oluştu. `/setup` ile tekrar dene.",
                ephemeral: true
            }).catch(() => {});
        }
    }
};
