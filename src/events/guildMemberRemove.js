const db = require("../database");

module.exports = (client) => {

    client.on("guildMemberRemove", async (member) => {

        const data = db.getMember(member.id);

        if (!data) return;

        if (data.status === "aprovado") {

            db.updateStatus(member.id, "inativo");

            console.log(
                `${member.user.tag} saiu do servidor e foi marcado como inativo.`
            );
        }
    });

};