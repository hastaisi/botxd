const { ActivityType } = require("discord.js");
const config = require("../config.json");
const { restoreMutes } = require("../utils/muteManager");
const { sendCurrentWatch } = require("../utils/activityWatch");
const { loadStaffCache, migrateJsonStaff } = require("../utils/staffStore");
const { loadSetupCache } = require("../utils/setupStore");

module.exports = {
    name: "ready",
    once: true,
    async execute(client) {
        console.log(`${client.user.tag} aktif!`);

        const applyStatus = () => {
            const statusText = config.playingMessage || "Developed by Percy";
            client.user.setPresence({
                activities: [
                    {
                        name: statusText,
                        type: ActivityType.Custom,
                        state: statusText
                    }
                ],
                status: "online"
            });
        };
        applyStatus();
        setInterval(applyStatus, 5 * 60 * 1000);

        try {
            const app = await client.application.fetch();
            const owners = new Set();
            if (app.owner?.id) owners.add(app.owner.id);
            if (app.owner?.members) {
                for (const member of app.owner.members.values()) {
                    owners.add(member.id);
                }
            }
            client.botOwners = [...owners];
            console.log(`Bot sahipleri: ${client.botOwners.join(", ") || "yok"}`);
        } catch (err) {
            client.botOwners = [];
            console.error("Bot sahibi alınamadı:", err.message);
        }

        try {
            await loadSetupCache();
            console.log("Sunucu kurulum kayıtları MongoDB'den yüklendi.");
        } catch (err) {
            console.error("Kurulum kayıtları yüklenemedi:", err.message);
        }

        try {
            await loadStaffCache();
            const migrated = await migrateJsonStaff([...client.guilds.cache.keys()]);
            if (migrated) console.log(`Yerel yetki kayıtları MongoDB'ye aktarıldı (${migrated}).`);
            console.log("Komut yetkisi kayıtları MongoDB'den yüklendi.");
        } catch (err) {
            console.error("Yetki kayıtları yüklenemedi:", err.message);
        }

        try {
            await restoreMutes(client);
            console.log("Aktif mute kayıtları yüklendi.");
        } catch (err) {
            console.error("Mute kayıtları yüklenemedi:", err.message);
        }

        try {
            await sendCurrentWatch(client);
        } catch (err) {
            console.error("İzleme durumu gönderilemedi:", err.message);
        }

        try {
            for (const guild of client.guilds.cache.values()) {
                await guild.members.fetch();
            }
        } catch (err) {
            console.error("Üye listesi alınamadı:", err.message);
        }

        try {
            const { startVerifyLoop } = require("../utils/verifySync");
            startVerifyLoop(client);
            console.log("Kurallar emoji tarama başladı.");
        } catch (err) {
            console.error("Kurallar tarama başlatılamadı:", err.message);
        }

        try {
            const { registerSlashCommands } = require("../utils/slash");
            await registerSlashCommands(client);
            console.log(
                `Slash komutları için davet: https://discord.com/oauth2/authorize?client_id=${client.user.id}&scope=bot%20applications.commands&permissions=8`
            );
        } catch (err) {
            console.error("Slash komutları kaydedilemedi:", err.message);
        }
    }
};
