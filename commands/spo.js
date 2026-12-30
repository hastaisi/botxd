const { AttachmentBuilder, ActivityType } = require("discord.js");
const Canvas = require("canvas");
const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");

module.exports = {
    name: "spo",
    description: "Spotify'da ne dinlediğini gösterir.",
    usage: "spo",
    async execute(message) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const activity = message.member.presence?.activities.find(
            (item) => item.name === "Spotify" && item.type === ActivityType.Listening
        );

        if (!activity) {
            return warnAuto(message, "Spotify'da aktif bir şarkı bulunamadı.");
        }

        const canvas = Canvas.createCanvas(600, 250);
        const ctx = canvas.getContext("2d");

        ctx.fillStyle = "#1DB954";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        try {
            const coverUrl = activity.assets?.largeImageURL && activity.assets.largeImageURL();
            if (coverUrl) {
                const cover = await Canvas.loadImage(coverUrl);
                ctx.drawImage(cover, 25, 25, 200, 200);
            } else {
                drawPlaceholder(ctx);
            }
        } catch (error) {
            console.error("Albüm kapağı yüklenemedi:", error);
            drawPlaceholder(ctx);
        }

        ctx.fillStyle = "#fff";
        ctx.font = "28px sans-serif";
        ctx.fillText(trimText(ctx, activity.details || "Bilinmeyen şarkı", 330), 240, 80);

        ctx.font = "22px sans-serif";
        ctx.fillText(trimText(ctx, activity.state || "Bilinmeyen sanatçı", 330), 240, 120);

        ctx.font = "18px sans-serif";
        ctx.fillText(`${message.author.username} dinliyor...`, 240, 180);

        const attachment = new AttachmentBuilder(canvas.toBuffer("image/png"), { name: "spotify.png" });

        try {
            await message.reply({ files: [attachment] });
            return successAuto(message, "Spotify bilgisi gönderildi.");
        } catch (err) {
            console.error(err);
            return errorAuto(message, "Spotify bilgisi gönderilirken hata oluştu.");
        }
    }
};

function drawPlaceholder(ctx) {
    ctx.fillStyle = "#2d2d2d";
    ctx.fillRect(25, 25, 200, 200);
    ctx.fillStyle = "#1DB954";
    ctx.font = "48px sans-serif";
    ctx.fillText("♪", 100, 130);
}

function trimText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let trimmed = text;
    while (trimmed.length && ctx.measureText(`${trimmed}...`).width > maxWidth) {
        trimmed = trimmed.slice(0, -1);
    }
    return `${trimmed}...`;
}
