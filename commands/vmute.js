const { muteCommand } = require("../utils/muteCommand");

module.exports = muteCommand({
    name: "vmute",
    type: "voice",
    title: "Ses Mute",
    missingRole: "Ses mute rolü ayarlı değil. `/setup` → Roller veya `/sesmuterol`",
    already: "Bu kullanıcı zaten ses muteli.",
    success: "ses mutelendi"
});
