const fs = require("fs");

module.exports = {
    name: "aprovados",

    async execute(interaction) {

        const db = JSON.parse(fs.readFileSync("./database.json"));

        const aprovados = Object.entries(db)
            .filter(([id, data]) => data.rank === "M")
            .slice(0, 10);

        if (aprovados.length === 0) {
            return interaction.reply({
                content: "Nenhum aprovado encontrado.",
                flags: 64
            });
        }

        const lista = aprovados.map(([id, data]) =>
            `👤 ${data.name} | ${data.cityId} | <@${id}>`
        ).join("\n");

        return interaction.reply({
            content: `📋 **Aprovados:**\n\n${lista}`,
            flags: 64
        });
    }
};