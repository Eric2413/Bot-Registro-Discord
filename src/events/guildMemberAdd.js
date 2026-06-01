const config = require("../config");
const db = require("../database");

module.exports = (client) => {

    client.on("guildMemberAdd", async (member) => {

        const data = db.getMember(member.id);

        if (!data) return;

        if (
            data.status === "aprovado" ||
            data.status === "inativo"
        ) {

            await member.roles.add(config.roles.membro)
                .catch(err => console.log("Erro cargo:", err.message));

            await member.setNickname(
                `[M] ${data.name} | ${data.cityId}`
            ).catch(err => console.log("Erro nickname:", err.message));

            db.updateStatus(member.id, "aprovado");

            const logChannel = await client.channels
                .fetch(config.logs.registro)
                .catch(() => null);

            if (logChannel?.isTextBased()) {
                await logChannel.send(
                    `🔄 ${member.user.tag} retornou ao servidor e teve o cadastro restaurado automaticamente.`
                ).catch(() => {});
            }

            console.log(
                `${member.user.tag} reintegrado automaticamente.`
            );
        }
    });

};