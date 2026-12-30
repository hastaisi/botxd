const {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ChannelSelectMenuBuilder,
    ChannelType,
    ContainerBuilder,
    MessageFlags,
    RoleSelectMenuBuilder,
    SectionBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    ThumbnailBuilder,
    UserSelectMenuBuilder
} = require("discord.js");
const { getSetup } = require("./setupStore");
const { getStaff } = require("./staffStore");

const CATEGORIES = [
    {
        id: "sunucu",
        emoji: "🛡️",
        title: "Sunucu",
        hint: "Giriş-çıkış ve boost kanalları",
        fields: [
            { key: "welcomeChannelId", label: "Giriş / Çıkış", type: "channel" },
            { key: "boostChannelId", label: "Boost", type: "channel" }
        ]
    },
    {
        id: "roller",
        emoji: "👤",
        title: "Roller",
        hint: "Chat mute ve ses mute rolleri",
        fields: [
            { key: "chatMuteRoleId", label: "Chat mute", type: "role" },
            { key: "voiceMuteRoleId", label: "Ses mute", type: "role" }
        ]
    },
    {
        id: "yetki",
        emoji: "📅",
        title: "Yetki",
        hint: "Kurucu dışı komut yetkisi",
        fields: [
            { key: "staffRoles", label: "Yetkili roller", type: "staffRoles" },
            { key: "staffUsers", label: "Yetkili kişiler", type: "staffUsers" }
        ]
    },
    {
        id: "ceza",
        emoji: "🔨",
        title: "Ceza",
        hint: "Ban ve mute log kanalları",
        fields: [
            { key: "banlog", label: "Ban log", type: "channel" },
            { key: "mutelog", label: "Mute log", type: "channel" }
        ]
    },
    {
        id: "kanallar",
        emoji: "💬",
        title: "Kanallar",
        hint: "İzleme kanalı",
        fields: [{ key: "watchChannelId", label: "İzleme kanalı", type: "channel" }]
    }
];

function payloadFlags(components) {
    return {
        flags: MessageFlags.IsComponentsV2,
        components
    };
}

function fieldValue(guild, field) {
    const setup = getSetup(guild.id);
    const staff = getStaff(guild.id);

    if (field.type === "staffRoles") return staff.roles.filter((id) => guild.roles.cache.has(id));
    if (field.type === "staffUsers") return staff.users;
    const id = setup[field.key];
    return id ? [id] : [];
}

function fieldDone(guild, field) {
    return fieldValue(guild, field).length > 0;
}

function categoryProgress(guild, category) {
    const done = category.fields.filter((field) => fieldDone(guild, field)).length;
    return { done, total: category.fields.length, complete: done === category.fields.length };
}

function overallProgress(guild) {
    const fields = CATEGORIES.flatMap((category) => category.fields);
    const done = fields.filter((field) => fieldDone(guild, field)).length;
    return { done, total: fields.length };
}

function formatField(guild, field) {
    const values = fieldValue(guild, field);
    if (!values.length) return "Ayarlanmadı";

    if (field.type === "role" || field.type === "staffRoles") {
        return values.map((id) => guild.roles.cache.get(id)?.toString() || `\`${id}\``).join(" ");
    }
    if (field.type === "channel") {
        return values.map((id) => guild.channels.cache.get(id)?.toString() || `\`${id}\``).join(" ");
    }
    return values.map((id) => `<@${id}>`).join(" ");
}

function headerSection(guild) {
    const { done, total } = overallProgress(guild);
    const percent = total ? Math.round((done / total) * 100) : 0;
    const left = total - done;
    const icon = guild.iconURL({ size: 256, extension: "png" });

    const section = new SectionBuilder().addTextDisplayComponents(
        (text) => text.setContent(
            `### Sunucu Yapılandırma\n` +
            `**Sunucu:** ${guild.name}\n` +
            `Tamamlanan: **${done}/${total}** · **${percent}%**\n` +
            `${left ? `Kalan: **${left}** ayar` : "Tüm ayarlar tamam."}`
        )
    );

    if (icon) {
        section.setThumbnailAccessory(new ThumbnailBuilder().setURL(icon));
    }

    return section;
}

function categorySection(guild, category) {
    const { done, total, complete } = categoryProgress(guild, category);
    const mark = complete ? "✓" : "!";

    return new SectionBuilder()
        .addTextDisplayComponents((text) => text.setContent(
            `**${category.emoji} ${category.title}**\n` +
            `${mark} Durum: **${done}/${total}**\n` +
            `${category.hint}`
        ))
        .setButtonAccessory(
            new ButtonBuilder()
                .setCustomId(`setup:cat:${category.id}`)
                .setLabel(complete ? "Görüntüle" : "Tamamla")
                .setStyle(complete ? ButtonStyle.Success : ButtonStyle.Secondary)
        );
}

function buildMain(guild) {
    const container = new ContainerBuilder()
        .setAccentColor(0x2ecc71)
        .addSectionComponents(headerSection(guild))
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small));

    for (const category of CATEGORIES) {
        container.addSectionComponents(categorySection(guild, category));
    }

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent("-# Eksik alanları tamamlamak için bir kategori seç.")
    );

    return payloadFlags([container]);
}

function selectForField(field) {
    const customId = `setup:field:${field.key}`;

    if (field.type === "channel") {
        return new ActionRowBuilder().addComponents(
            new ChannelSelectMenuBuilder()
                .setCustomId(customId)
                .setPlaceholder(field.label)
                .setMinValues(0)
                .setMaxValues(1)
                .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        );
    }

    if (field.type === "staffUsers") {
        return new ActionRowBuilder().addComponents(
            new UserSelectMenuBuilder()
                .setCustomId(customId)
                .setPlaceholder(field.label)
                .setMinValues(0)
                .setMaxValues(10)
        );
    }

    const max = field.type === "staffRoles" ? 10 : 1;
    return new ActionRowBuilder().addComponents(
        new RoleSelectMenuBuilder()
            .setCustomId(customId)
            .setPlaceholder(field.label)
            .setMinValues(0)
            .setMaxValues(max)
    );
}

function buildCategory(guild, categoryId) {
    const category = CATEGORIES.find((item) => item.id === categoryId);
    if (!category) return buildMain(guild);

    const { done, total } = categoryProgress(guild, category);
    const lines = category.fields.map((field) => {
        const mark = fieldDone(guild, field) ? "✓" : "!";
        return `${mark} **${field.label}:** ${formatField(guild, field)}`;
    });

    const container = new ContainerBuilder()
        .setAccentColor(0x2ecc71)
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                `### ${category.emoji} ${category.title}\n${category.hint}\nDurum: **${done}/${total}**\n\n${lines.join("\n")}`
            )
        )
        .addSeparatorComponents(new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small));

    for (const field of category.fields) {
        container.addActionRowComponents(selectForField(field));
    }

    const buttons = [
        new ButtonBuilder()
            .setCustomId("setup:main")
            .setLabel("Geri")
            .setStyle(ButtonStyle.Secondary)
    ];

    if (category.fields.length) {
        buttons.push(
            new ButtonBuilder()
                .setCustomId(`setup:clearcat:${category.id}`)
                .setLabel("Tümünü kaldır")
                .setStyle(ButtonStyle.Danger)
                .setDisabled(done === 0)
        );
    }

    for (const field of category.fields) {
        if (!fieldDone(guild, field)) continue;
        if (buttons.length >= 5) break;
        buttons.push(
            new ButtonBuilder()
                .setCustomId(`setup:clear:${field.key}`)
                .setLabel(`${field.label} kaldır`)
                .setStyle(ButtonStyle.Danger)
        );
    }

    container.addActionRowComponents(new ActionRowBuilder().addComponents(buttons));

    return payloadFlags([container]);
}

module.exports = {
    CATEGORIES,
    buildMain,
    buildCategory
};
