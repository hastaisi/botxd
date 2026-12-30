const { errorStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { buildMain } = require("../utils/setupPanel");

module.exports = {
    name: "setup",
    description: "Sunucu yapılandırma panelini açar.",
    usage: "setup",
    async execute(message) {
        if (denyIfCannotManageStaff(message, errorStay)) return;
        return message.channel.send(buildMain(message.guild));
    }
};
