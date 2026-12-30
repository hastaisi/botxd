const { unmuteCommand } = require("../utils/unmuteCommand");

module.exports = unmuteCommand({
    name: "unmute",
    type: "chat",
    title: "Chat Unmute",
    notMuted: "Bu kullanıcı chat muteli değil.",
    success: "chat mutesi kaldırıldı"
});
