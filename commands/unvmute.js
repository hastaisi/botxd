const { unmuteCommand } = require("../utils/unmuteCommand");

module.exports = unmuteCommand({
    name: "unvmute",
    type: "voice",
    title: "Ses Unmute",
    notMuted: "Bu kullanıcı ses muteli değil.",
    success: "ses mutesi kaldırıldı"
});
