const { muteRoleCommand } = require("../utils/muteRoleCommand");

module.exports = muteRoleCommand({
    name: "sesmuterol",
    key: "voiceMuteRoleId",
    label: "Ses mute rolü",
    type: "voice"
});
