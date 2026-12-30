const { errorStay, successStay } = require("../utils/embed");
const { denyIfCannotManageStaff } = require("../utils/staff");
const { getStaff } = require("../utils/staffStore");

module.exports = {
    name: "ytliste",
    description: "Bu sunucuda bot komut yetkisi olan kişi ve rolleri listeler.",
    usage: "ytliste",
    async execute(message) {
        if (denyIfCannotManageStaff(message, errorStay)) return;

        const staff = getStaff(message.guild.id);
        const users = staff.users.length
            ? staff.users.map((id) => `<@${id}>`).join(" ")
            : "Yok";
        const roles = staff.roles.length
            ? staff.roles.map((id) => `<@&${id}>`).join(" ")
            : "Yok";

        return successStay(message, `Komut yetkisi listesi:\nKişiler: ${users}\nRoller: ${roles}`);
    }
};
