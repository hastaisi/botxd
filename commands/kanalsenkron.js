const { errorStay, successStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { resyncCategoryChannels } = require("../utils/muteManager");

module.exports = {
    name: "kanalsenkron",
    description: "Kanalları kategorileriyle yeniden senkronlar.",
    usage: "kanalsenkron",
    async execute(message) {
        if (denyIfCannotManageStaff(message, errorStay)) return;

        const synced = await resyncCategoryChannels(message.guild);
        return successStay(
            message,
            `${synced} kanal kategorisine senkronlandı. Artık yerlerini sürükleyerek düzenleyebilirsin.`
        );
    }
};
