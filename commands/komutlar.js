const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");

module.exports = {
    name: "komutlar",
    description: "Botta bulunan tüm komutları listeler.",
    usage: "komutlar",
    async execute(message) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const seen = new Set();
        const komutlar = [...message.client.commands.values()]
            .filter((cmd) => {
                if (!cmd.name || cmd.name === "komutlar" || seen.has(cmd.name)) return false;
                seen.add(cmd.name);
                return true;
            })
            .map((cmd) => {
                const aciklama = cmd.description ? ` — ${cmd.description}` : "";
                return `• \`/${cmd.name}\`${aciklama}`;
            });

        if (!komutlar.length) return warnAuto(message, "Hiç komut bulunamadı.");

        return successAuto(message, `\n${komutlar.join("\n")}`);
    }
};
