const { errorAuto, successAuto } = require("../utils/embed");
const { denyIfNotStaff } = require("../utils/staff");
const { reasonListText } = require("../utils/muteSebepler");
const config = require("../config.json");

module.exports = {
    name: "mutesebepler",
    description: "Hazır mute sebep ve sürelerini listeler.",
    usage: "mutesebepler",
    async execute(message) {
        if (denyIfNotStaff(message, errorAuto)) return;
        return successAuto(
            message,
            `Hazır mute cezaları:\n\n${reasonListText(config.prefix)}\n\nReklam cezası mute değil, uzaklaştırma: \`.kick @üye reklam\``
        );
    }
};
