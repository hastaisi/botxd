const { clearGuildCommands } = require("../utils/slash");

module.exports = {
    name: "guildCreate",
    async execute(guild) {
        try {
            await clearGuildCommands(guild.client, guild.id);
        } catch (err) {
            console.error(`Sunucu komutları temizlenemedi (${guild.name}): ${err.message}`);
        }
    }
};
