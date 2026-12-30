const { warnStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { getSetup } = require("../utils/setupStore");

module.exports = {
    name: "muterol",
    description: "Chat ve ses mute rollerini gösterir.",
    usage: "muterol",
    async execute(message) {
        if (denyIfCannotManageStaff(message, warnStay)) return;

        const setup = getSetup(message.guild.id);
        const chat = setup.chatMuteRoleId ? `<@&${setup.chatMuteRoleId}>` : "Ayarlı değil";
        const voice = setup.voiceMuteRoleId ? `<@&${setup.voiceMuteRoleId}>` : "Ayarlı değil";

        return warnStay(
            message,
            `Chat mute: ${chat}\nSes mute: ${voice}\n\nAyarlamak için:\n\`/chatmuterol\`\n\`/sesmuterol\`\nveya \`/setup\` → Roller`
        );
    }
};
