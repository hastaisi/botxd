
const { Client, Collection, GatewayIntentBits, Partials } = require("discord.js");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const config = require("./config.json");

async function connectDB() {
    mongoose.set("strictQuery", true);
    await mongoose.connect(config.mongoURL);
    console.log("MongoDB bağlantısı başarılı.");
}

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.MessageContent
    ],
    partials: [
        Partials.Message,
        Partials.Channel,
        Partials.Reaction,
        Partials.User,
        Partials.GuildMember
    ]
});

client.commands = new Collection();
client.muteTimeouts = new Map();

const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
    try {
        const command = require(path.join(commandsPath, file));

        if (!command.name || typeof command.execute !== "function") {
            console.warn(`${file} geçerli bir komut değil, atlandı.`);
            continue;
        }

        client.commands.set(command.name.toLowerCase(), command);

        for (const alias of command.aliases || []) {
            client.commands.set(String(alias).toLowerCase(), command);
        }
    } catch (err) {
        console.error(`${file} yüklenirken hata oluştu:`, err);
    }
}

const eventsPath = path.join(__dirname, "events");
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(".js"));

for (const file of eventFiles) {
    try {
        const event = require(path.join(eventsPath, file));

        if (!event.name || typeof event.execute !== "function") {
            console.warn(`${file} geçerli bir event değil, atlandı.`);
            continue;
        }

        const handler = (...args) => {
            Promise.resolve(event.execute(...args, client))
                .catch(err => console.error(`${event.name} event hatası:`, err));
        };

        if (event.once) {
            client.once(event.name, handler);
        } else {
            client.on(event.name, handler);
        }
    } catch (err) {
        console.error(`${file} yüklenirken hata oluştu:`, err);
    }
}

client.once("ready", () => {
    console.log(`${client.user.tag} başarıyla aktif oldu.`);
});

client.on("error", err => {
    console.error("Discord istemci hatası:", err);
});

process.on("unhandledRejection", err => {
    console.error("Yakalanmayan hata:", err);
});

async function startBot() {
    try {
        await connectDB();
    } catch (err) {
        console.error("MongoDB bağlantı hatası:", err.message);
        process.exit(1);
    }

    if (!config.token || config.token === "BOT_TOKENINI_BURAYA_YAZ") {
        console.error("config.json içine geçerli bir bot tokeni yaz.");
        process.exit(1);
    }

    try {
        await client.login(config.token);
    } catch (err) {
        console.error("Discord giriş hatası:", err.message);
        process.exit(1);
    }
}

startBot();
