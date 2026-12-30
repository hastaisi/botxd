const { getSetup } = require("./setupStore");
const { emojiKey } = require("./verifyReact");
const { sendSetupChannel, memberEmbed } = require("./memberLog");

async function giveVerifyRole(guild, userId, reason = "Kurallar emojisi") {
    const setup = getSetup(guild.id);
    if (!setup.verifyRoleId || !setup.verifyMessageId) return false;

    const role = guild.roles.cache.get(setup.verifyRoleId);
    if (!role || !role.editable) return false;

    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member) {
        console.log("Kurallar tıklayan üye sunucuda yok:", userId);
        return false;
    }
    if (member.user.bot || member.roles.cache.has(role.id)) return false;

    await member.roles.add(role, reason);
    console.log("Kurallar tıklayan:", member.user.tag, member.id);
    await sendSetupChannel(guild, "welcomeChannelId", {
        embeds: [
            memberEmbed(
                "Green",
                "✅ Kurallar",
                member,
                `${member} emojiye tıkladı, kanallar açıldı.`
            )
        ]
    }).catch(() => {});
    return true;
}

async function takeVerifyRole(guild, userId, reason = "Kurallar emojisi kaldırıldı") {
    const setup = getSetup(guild.id);
    if (!setup.verifyRoleId) return false;

    const role = guild.roles.cache.get(setup.verifyRoleId);
    if (!role || !role.editable) return false;

    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member || !member.roles.cache.has(role.id)) return false;

    await member.roles.remove(role, reason);
    return true;
}

async function syncVerifyReactions(guild) {
    const setup = getSetup(guild.id);
    if (!setup.verifyChannelId || !setup.verifyMessageId || !setup.verifyEmoji || !setup.verifyRoleId) {
        return 0;
    }

    const channel = await guild.channels.fetch(setup.verifyChannelId).catch(() => null);
    if (!channel?.isTextBased()) return 0;

    const message = await channel.messages.fetch(setup.verifyMessageId).catch(() => null);
    if (!message) return 0;

    const reactions = message.reactions.cache.filter((item) =>
        emojiKey(item.emoji) === String(setup.verifyEmoji) ||
        String(item.emoji.name || "").toLowerCase() === "qwe"
    );
    if (!reactions.size) return 0;

    let given = 0;
    for (const reaction of reactions.values()) {
        await reaction.users.fetch({ limit: 100 }).catch((err) => {
            console.error("Kurallar tıklayanlar alınamadı:", err.message);
        });
        for (const user of reaction.users.cache.values()) {
            try {
                if (await giveVerifyRole(guild, user.id, "Kurallar emojisi (senkron)")) given += 1;
            } catch (err) {
                console.error("Kurallar senkron hatası:", user.id, err.message);
            }
        }
    }
    return given;
}

async function handleRawVerify(packet, client) {
    if (!packet?.t || !packet?.d) return;
    if (packet.t !== "MESSAGE_REACTION_ADD" && packet.t !== "MESSAGE_REACTION_REMOVE") return;

    const data = packet.d;
    if (!data.guild_id || !data.user_id || !data.message_id) return;

    const guild = client.guilds.cache.get(data.guild_id);
    if (!guild) return;

    const setup = getSetup(guild.id);
    if (data.message_id !== setup.verifyMessageId) return;
    const rawEmoji = data.emoji || {};
    if (emojiKey(rawEmoji) !== String(setup.verifyEmoji) && String(rawEmoji.name || "").toLowerCase() !== "qwe") return;
    if (data.user_id === client.user.id) return;

    try {
        if (packet.t === "MESSAGE_REACTION_ADD") {
            await giveVerifyRole(guild, data.user_id);
        } else {
            await takeVerifyRole(guild, data.user_id);
        }
    } catch (err) {
        console.error("Kurallar raw hatası:", data.user_id, err.message);
    }
}

function startVerifyLoop(client) {
    const run = async () => {
        for (const guild of client.guilds.cache.values()) {
            try {
                const given = await syncVerifyReactions(guild);
                if (given) console.log(`${guild.name} kurallar senkron: ${given}`);
            } catch (err) {
                console.error("Kurallar tarama hatası:", guild.name, err.message);
            }
        }
    };

    run().catch((err) => console.error(err));
    setInterval(() => {
        run().catch((err) => console.error(err));
    }, 15000);
}

module.exports = {
    giveVerifyRole,
    takeVerifyRole,
    syncVerifyReactions,
    handleRawVerify,
    startVerifyLoop
};
