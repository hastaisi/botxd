const { denyIfCannotManageStaff } = require("../utils/staff");
const { updateSetup, getSetup } = require("../utils/setupStore");
const { applyMuteOverwrites } = require("../utils/muteManager");
const { runSetupCommand } = require("../utils/setupCommand");

function muteRoleCommand({ name, key, label, type }) {
    return {
        name,
        description: `${label} ayarlar veya kaldırır.`,
        usage: `${name} @rol / kaldır`,
        async execute(message, args) {
            const setup = getSetup(message.guild.id);
            await runSetupCommand(message, args, {
                deny: denyIfCannotManageStaff,
                usage: `Kullanım: \`.${name} @rol\` veya \`.${name} kaldır\`` +
                    (setup[key] ? `\nŞu an: <@&${setup[key]}>` : ""),
                invalid: "Rol etiketle.",
                cleared: `${label} kaldırıldı.`,
                clear: () => updateSetup(message.guild.id, { [key]: null }),
                async resolve(msg) {
                    const role = msg.mentions.roles.first();
                    if (!role) return "missing";
                    return role;
                },
                async save(role) {
                    await updateSetup(message.guild.id, { [key]: role.id });
                    await applyMuteOverwrites(message.guild, role, type);
                },
                saved: (role) => `${label}: ${role}`
            });
        }
    };
}

module.exports = { muteRoleCommand };
