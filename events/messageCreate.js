function normalize(text) {
    return String(text || "")
        .toLocaleLowerCase("tr")
        .replace(/[^\p{L}\p{N}\s]/gu, "")
        .replace(/\s+/g, " ")
        .trim();
}

function greetingReply(content) {
    const text = normalize(content);
    if (!text) return null;

    if (
        text === "selamun aleykum" ||
        text === "selamün aleyküm" ||
        text === "selamunaleykum" ||
        text === "selamünaleyküm" ||
        text.startsWith("selamun aleykum") ||
        text.startsWith("selamün aleyküm")
    ) {
        return "Aleyküm selam, hoş geldin 👋";
    }

    const first = text.split(" ")[0];
    if (first === "sa" || first === "selam" || first === "slm") {
        return "as, hoş geldin 👋";
    }

    return null;
}

module.exports = {
    name: "messageCreate",
    async execute(message) {
        if (message.author.bot || !message.guild) return;

        const reply = greetingReply(message.content);
        if (!reply) return;

        await message.reply(reply).catch(() => {});
    }
};
