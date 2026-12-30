const {
    SlashCommandBuilder,
    ChannelType,
    PermissionFlagsBits,
    REST,
    Routes,
    Collection
} = require("discord.js");

const TEXT_CHANNELS = [ChannelType.GuildText, ChannelType.GuildAnnouncement];
const LOCK_CHANNELS = [
    ChannelType.GuildText,
    ChannelType.GuildAnnouncement,
    ChannelType.GuildVoice,
    ChannelType.GuildStageVoice
];

const ADMIN_COMMANDS = new Set(["yaz"]);

function user(name, description, required = false) {
    return { kind: "user", name, description, required };
}

function role(name, description, required = false) {
    return { kind: "role", name, description, required };
}

function channel(name, description, types, required = false) {
    return { kind: "channel", name, description, types, required };
}

function str(name, description, required = false) {
    return { kind: "string", name, description, required };
}

function integer(name, description, required, min, max) {
    return { kind: "integer", name, description, required, min, max };
}

function bool(name, description) {
    return { kind: "boolean", name, description, required: false };
}

function attachment(name, description, required = false) {
    return { kind: "attachment", name, description, required };
}

const MEMBER_REASON = [
    user("uye", "Hedef üye", true),
    str("sebep", "Sebep", true)
];

const CHANNEL_RESET = [
    channel("kanal", "Ayarlanacak kanal", TEXT_CHANNELS),
    bool("kaldir", "Ayarı kaldır")
];

const ROLE_RESET = [
    role("rol", "Ayarlanacak rol"),
    bool("kaldir", "Ayarı kaldır")
];

const STAFF_TARGETS = [
    user("uye", "Yetki verilecek veya alınacak kişi"),
    user("uye2", "İkinci kişi"),
    user("uye3", "Üçüncü kişi"),
    role("rol", "Yetki verilecek veya alınacak rol"),
    role("rol2", "İkinci rol"),
    role("rol3", "Üçüncü rol")
];

const SPECS = {
    ban: MEMBER_REASON,
    kick: MEMBER_REASON,
    uyarı: MEMBER_REASON,
    unmute: MEMBER_REASON,
    unvmute: MEMBER_REASON,
    mute: [
        user("uye", "Susturulacak üye", true),
        str("sebep", "Hazır sebep (hakaret, spam) veya süre (10m, 1h)"),
        str("ekstra", "Ek açıklama")
    ],
    vmute: [
        user("uye", "Susturulacak üye", true),
        str("sebep", "Hazır sebep (hakaret, spam) veya süre (10m, 1h)"),
        str("ekstra", "Ek açıklama")
    ],
    unban: [
        str("id", "Yasaklı kullanıcının ID'si", true),
        str("sebep", "Yasağın kaldırılma sebebi", true)
    ],
    member: [user("uye", "Bilgisi görüntülenecek üye")],
    sicil: [user("uye", "Sicili görüntülenecek üye")],
    git: [user("uye", "Ses kanalına gidilecek üye", true)],
    çek: [user("uye", "Ses kanalına çekilecek üye", true)],
    rolver: [user("uye", "Rol verilecek üye", true), role("rol", "Verilecek rol", true)],
    rolal: [user("uye", "Rolü alınacak üye", true), role("rol", "Alınacak rol", true)],
    clear: [integer("miktar", "Silinecek mesaj sayısı", true, 1, 100)],
    yavaş: [str("sure", "Süre (10s, 1m) veya 0", true)],
    kilit: [channel("kanal", "Kilitlenecek kanal", LOCK_CHANNELS)],
    aç: [channel("kanal", "Kilidi açılacak kanal", LOCK_CHANNELS)],
    hgkanal: CHANNEL_RESET,
    cikiskanal: CHANNEL_RESET,
    boostkanal: CHANNEL_RESET,
    banlog: CHANNEL_RESET,
    mutelog: CHANNEL_RESET,
    izleme: CHANNEL_RESET,
    chatmuterol: ROLE_RESET,
    sesmuterol: ROLE_RESET,
    yt: STAFF_TARGETS,
    ytal: STAFF_TARGETS,
    yaz: [
        str("metin", "Yazılacak mesaj", true),
        channel("kanal", "Mesajın gideceği kanal", TEXT_CHANNELS),
        str("mesaj", "Yanıtlanacak mesajın ID'si veya linki")
    ],
    dogrula: [
        str("mesaj", "Kurallar mesajının ID'si veya linki", true),
        role("rol", "Doğrulama sonrası verilecek rol", true)
    ],
    emojiekle: [
        str("isim", "Emoji adı", true),
        attachment("gorsel", "Emoji görseli", true)
    ]
};

function clip(text, max = 100) {
    const value = String(text || "Komut").trim() || "Komut";
    return value.length > max ? value.slice(0, max) : value;
}

function uniqueCommands(commands) {
    const seen = new Set();
    const list = [];
    for (const command of commands) {
        if (!command?.name || seen.has(command)) continue;
        seen.add(command);
        list.push(command);
    }
    return list;
}

function addOptions(builder, commandName) {
    for (const option of SPECS[commandName] || []) {
        if (option.kind === "user") {
            builder.addUserOption((item) =>
                item.setName(option.name).setDescription(option.description).setRequired(option.required)
            );
        } else if (option.kind === "role") {
            builder.addRoleOption((item) =>
                item.setName(option.name).setDescription(option.description).setRequired(option.required)
            );
        } else if (option.kind === "channel") {
            builder.addChannelOption((item) => {
                item.setName(option.name).setDescription(option.description).setRequired(option.required);
                if (option.types?.length) item.addChannelTypes(...option.types);
                return item;
            });
        } else if (option.kind === "string") {
            builder.addStringOption((item) =>
                item.setName(option.name).setDescription(option.description).setRequired(option.required)
            );
        } else if (option.kind === "integer") {
            builder.addIntegerOption((item) => {
                item.setName(option.name).setDescription(option.description).setRequired(option.required);
                if (Number.isInteger(option.min)) item.setMinValue(option.min);
                if (Number.isInteger(option.max)) item.setMaxValue(option.max);
                return item;
            });
        } else if (option.kind === "boolean") {
            builder.addBooleanOption((item) =>
                item.setName(option.name).setDescription(option.description).setRequired(false)
            );
        } else if (option.kind === "attachment") {
            builder.addAttachmentOption((item) =>
                item.setName(option.name).setDescription(option.description).setRequired(option.required)
            );
        }
    }
    return builder;
}

function buildSlashPayload(commands) {
    const payload = [];
    const used = new Set();

    for (const command of uniqueCommands(commands)) {
        const names = [command.name, ...(command.aliases || [])].map((name) => String(name).toLowerCase());
        for (const name of names) {
            if (used.has(name)) continue;
            try {
                const builder = new SlashCommandBuilder()
                    .setName(name)
                    .setDescription(clip(command.description))
                    .setDMPermission(false);
                if (ADMIN_COMMANDS.has(command.name)) {
                    builder.setDefaultMemberPermissions(PermissionFlagsBits.Administrator);
                }
                addOptions(builder, command.name);
                payload.push(builder.toJSON());
                used.add(name);
            } catch (err) {
                console.warn(`${name} slash komutu oluşturulamadı: ${err.message}`);
            }
        }
    }

    return payload;
}

function snowflake(value) {
    const ids = String(value || "").match(/\d{17,20}/g);
    return ids ? ids[ids.length - 1] : null;
}

function collectUser(interaction, name, bucket, asArg) {
    const selected = interaction.options.getUser(name);
    if (!selected) return;
    bucket.users.set(selected.id, selected);
    const member = interaction.options.getMember(name);
    if (member?.roles?.cache) bucket.members.set(member.id, member);
    if (asArg) bucket.args.push(selected.id);
}

function collectRole(interaction, name, bucket) {
    const selected = interaction.options.getRole(name);
    if (selected) bucket.roles.set(selected.id, selected);
}

function collectChannel(interaction, name, bucket) {
    const selected = interaction.options.getChannel(name);
    if (selected) bucket.channels.set(selected.id, selected);
}

function readSlashInput(interaction, command) {
    const bucket = {
        args: [],
        members: new Collection(),
        users: new Collection(),
        roles: new Collection(),
        channels: new Collection(),
        attachments: new Collection(),
        reference: null
    };

    const name = command.name;
    const options = interaction.options;

    if (["ban", "kick", "uyarı", "unmute", "unvmute"].includes(name)) {
        collectUser(interaction, "uye", bucket, true);
        const sebep = options.getString("sebep");
        if (sebep) bucket.args.push(sebep);
        return bucket;
    }

    if (name === "mute" || name === "vmute") {
        collectUser(interaction, "uye", bucket, true);
        const sebep = options.getString("sebep");
        const ekstra = options.getString("ekstra");
        if (sebep) {
            bucket.args.push(sebep);
            if (ekstra) bucket.args.push(ekstra);
        }
        return bucket;
    }

    if (name === "unban") {
        const id = snowflake(options.getString("id")) || options.getString("id");
        const sebep = options.getString("sebep");
        if (id) bucket.args.push(id);
        if (sebep) bucket.args.push(sebep);
        return bucket;
    }

    if (["member", "sicil", "git", "çek"].includes(name)) {
        collectUser(interaction, "uye", bucket, true);
        return bucket;
    }

    if (name === "rolver" || name === "rolal") {
        collectUser(interaction, "uye", bucket, true);
        collectRole(interaction, "rol", bucket);
        return bucket;
    }

    if (name === "clear") {
        const amount = options.getInteger("miktar");
        if (amount) bucket.args.push(String(amount));
        return bucket;
    }

    if (name === "yavaş") {
        const sure = options.getString("sure");
        if (sure) bucket.args.push(sure);
        return bucket;
    }

    if (name === "kilit" || name === "aç") {
        collectChannel(interaction, "kanal", bucket);
        return bucket;
    }

    if (["hgkanal", "cikiskanal", "boostkanal", "banlog", "mutelog", "izleme"].includes(name)) {
        if (options.getBoolean("kaldir")) {
            bucket.args.push("kaldır");
            return bucket;
        }
        collectChannel(interaction, "kanal", bucket);
        return bucket;
    }

    if (name === "chatmuterol" || name === "sesmuterol") {
        if (options.getBoolean("kaldir")) {
            bucket.args.push("kaldır");
            return bucket;
        }
        collectRole(interaction, "rol", bucket);
        return bucket;
    }

    if (name === "yt" || name === "ytal") {
        for (const key of ["uye", "uye2", "uye3"]) collectUser(interaction, key, bucket, false);
        for (const key of ["rol", "rol2", "rol3"]) collectRole(interaction, key, bucket);
        return bucket;
    }

    if (name === "yaz") {
        const metin = options.getString("metin");
        const kanal = options.getChannel("kanal");
        if (kanal) {
            bucket.channels.set(kanal.id, kanal);
            bucket.args.push(kanal.id);
        }
        if (metin) bucket.args.push(metin);
        const messageId = snowflake(options.getString("mesaj"));
        if (messageId) bucket.reference = { messageId };
        return bucket;
    }

    if (name === "dogrula") {
        const messageId = snowflake(options.getString("mesaj"));
        if (messageId) bucket.reference = { messageId };
        collectRole(interaction, "rol", bucket);
        return bucket;
    }

    if (name === "emojiekle") {
        const isim = options.getString("isim");
        const gorsel = options.getAttachment("gorsel");
        if (isim) bucket.args.push(isim);
        if (gorsel) bucket.attachments.set(gorsel.id, gorsel);
        return bucket;
    }

    return bucket;
}

function bindChannel(channel, send) {
    if (!channel) return channel;
    return new Proxy(channel, {
        get(target, prop) {
            if (prop === "send") return send;
            const value = target[prop];
            return typeof value === "function" ? value.bind(target) : value;
        }
    });
}

function createSlashMessage(interaction, command) {
    const input = readSlashInput(interaction, command);
    const message = {
        slashInteraction: interaction,
        slashUsed: false,
        guild: interaction.guild,
        author: interaction.user,
        member: interaction.member,
        client: interaction.client,
        mentions: {
            members: input.members,
            users: input.users,
            roles: input.roles,
            channels: input.channels
        },
        attachments: input.attachments,
        reference: input.reference,
        content: "",
        id: interaction.id,
        async delete() {},
        async reply(payload) {
            return deliver(payload);
        }
    };

    async function deliver(payload) {
        message.slashUsed = true;
        const body = typeof payload === "string" ? { content: payload } : payload;
        if (!interaction.replied) return interaction.editReply(body);
        return interaction.followUp(body);
    }

    message.channel = bindChannel(interaction.channel, deliver);
    return { message, args: input.args };
}

async function handleSlashCommand(interaction) {
    if (!interaction.inGuild()) {
        await interaction.reply({ content: "Bu komut sadece sunucuda kullanılır.", ephemeral: true }).catch(() => {});
        return;
    }

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) {
        await interaction.reply({ content: "Bu komut bulunamadı.", ephemeral: true }).catch(() => {});
        return;
    }

    try {
        await interaction.deferReply();
        const { message, args } = createSlashMessage(interaction, command);
        await command.execute(message, args);
        if (!message.slashUsed) {
            await interaction.deleteReply().catch(() => {});
        }
    } catch (err) {
        console.error("Slash komut hatası:", err);
        const payload = {
            content: "Komut çalıştırılırken bir hata oluştu.",
            embeds: [],
            components: []
        };
        if (interaction.deferred || interaction.replied) {
            await interaction.editReply(payload).catch(() => {});
        } else {
            await interaction.reply({ content: payload.content, ephemeral: true }).catch(() => {});
        }
    }
}

async function clearGuildCommands(client, guildId) {
    const rest = new REST({ version: "10" }).setToken(client.token);
    await rest.put(Routes.applicationGuildCommands(client.user.id, guildId), { body: [] });
}

async function registerSlashCommands(client) {
    client.slashPayload = buildSlashPayload(client.commands.values());
    console.log(`Slash komut tanımı: ${client.slashPayload.length}`);

    const rest = new REST({ version: "10" }).setToken(client.token);
    await rest.put(Routes.applicationCommands(client.user.id), { body: client.slashPayload });
    console.log("Global slash komutları kaydedildi.");

    for (const guild of client.guilds.cache.values()) {
        try {
            await clearGuildCommands(client, guild.id);
            console.log(`Sunucu komutları temizlendi: ${guild.name}`);
        } catch (err) {
            console.error(`Sunucu komutları temizlenemedi (${guild.name}): ${err.message}`);
        }
    }
}

module.exports = {
    buildSlashPayload,
    handleSlashCommand,
    clearGuildCommands,
    registerSlashCommands
};
