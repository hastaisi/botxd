const { muteCommand } = require("../utils/muteCommand");

module.exports = muteCommand({
    name: "mute",
    type: "chat",
    title: "Chat Mute",
    missingRole: "Chat mute rolü ayarlı değil. `/setup` → Roller veya `/chatmuterol`",
    already: "Bu kullanıcı zaten chat muteli.",
    success: "chat mutelendi"
});
