const { errorAuto, successAuto, warnAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { isWatchChannel } = require("../utils/activityWatch");

module.exports = {
    name: "clear",
    description: "Belirtilen sayıda mesajı siler.",
    usage: "clear <1-100>",
    async execute(message, args) {
        if (denyIfNotStaff(message, errorAuto)) return;

        const amount = parseInt(args[0], 10);
        if (!amount || amount < 1 || amount > 100) {
            return warnAuto(message, "1 ile 100 arasında bir sayı gir.");
        }

        if (isWatchChannel(message.client, message.channel.id)) {
            return errorAuto(message, "İzleme mesajları silinmez.");
        }

        try {
            await message.delete().catch(() => {});
            const deleted = await message.channel.bulkDelete(amount, true);
            return successAuto(message, `${deleted.size} mesaj silindi.`);
        } catch (err) {
            console.error(err);
            return errorAuto(message, "Mesajlar silinemedi. 14 günden eski mesajlar veya yetki eksik olabilir.");
        }
    }
};
