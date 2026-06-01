const {
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    EmbedBuilder,
    ButtonBuilder,
    ButtonStyle
} = require("discord.js");

const config = require("../config");
const db = require("../database");

module.exports = (client) => {

    async function sendLog(embed) {
        const logChannel = await client.channels.fetch(config.logs.registro).catch(() => null);
        if (logChannel?.isTextBased()) {
            logChannel.send({ embeds: [embed] }).catch(() => {});
        }
    }

    client.on("interactionCreate", async (interaction) => {

        // ======================
        // BOTÃO REGISTRO
        // ======================
        if (interaction.isButton()) {

            if (interaction.customId === "registro_form") {

                const user = db.getMember(interaction.user.id);

                if (user?.status === "aprovado") {
                    return interaction.reply({
                        content: "❌ Você já faz parte da facção.",
                        flags: 64
                    });
                }

                if (user?.status === "pendente") {
                    return interaction.reply({
                        content: "⏳ Seu registro já está em análise.",
                        flags: 64
                    });
                }

                const modal = new ModalBuilder()
                    .setCustomId("registro_modal")
                    .setTitle("Registro Tropa do Sete");

                const nome = new TextInputBuilder()
                    .setCustomId("nome")
                    .setLabel("Nome In-Game")
                    .setStyle(TextInputStyle.Short);

                const idCidade = new TextInputBuilder()
                    .setCustomId("idcidade")
                    .setLabel("ID da Cidade")
                    .setStyle(TextInputStyle.Short);

                const telefone = new TextInputBuilder()
                    .setCustomId("telefone")
                    .setLabel("Telefone")
                    .setStyle(TextInputStyle.Short);

                    const recrutador = new TextInputBuilder()
    .setCustomId("recrutador")
    .setLabel("Quem te recrutou?")
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

                modal.addComponents(
    new ActionRowBuilder().addComponents(nome),
    new ActionRowBuilder().addComponents(idCidade),
    new ActionRowBuilder().addComponents(telefone),
    new ActionRowBuilder().addComponents(recrutador)
);
                return interaction.showModal(modal);
            }

            // ======================
            // APROVAR
            // ======================
            if (interaction.customId.startsWith("aprovar_")) {

                const userId = interaction.customId.split("_")[1];
                const memberData = db.getMember(userId);

                if (!memberData) {
                    return interaction.reply({ content: "Não encontrado.", flags: 64 });
                }

                const member = await interaction.guild.members.fetch(userId).catch(() => null);
                if (!member) return;

                db.updateStatus(userId, "aprovado");

                await member.roles.add(config.roles.membro).catch(() => {});
                await member.roles.remove(config.roles.pendente).catch(() => {});

                await member.setNickname(`[M] ${memberData.name} | ${memberData.cityId}`).catch(() => {});

                await sendLog(
                    new EmbedBuilder()
                        .setTitle("✅ APROVADO")
                        .addFields(
                            { name: "Usuário", value: `<@${userId}>` }
                        )
                        .setColor("Green")
                );

                return interaction.reply({ content: "Aprovado!", flags: 64 });
            }

            // ======================
            // REPROVAR
            // ======================
            if (interaction.customId.startsWith("reprovar_")) {

                const userId = interaction.customId.split("_")[1];

                db.updateStatus(userId, "reprovado");

                const member = await interaction.guild.members.fetch(userId).catch(() => null);
                if (member) {
                    await member.kick("Reprovado na facção").catch(() => {});
                }

                await sendLog(
                    new EmbedBuilder()
                        .setTitle("❌ REPROVADO")
                        .setColor("Red")
                        .addFields(
                            { name: "Usuário", value: `<@${userId}>` }
                        )
                );

                return interaction.reply({ content: "Reprovado.", flags: 64 });
            }
        }

        // ======================
        // MODAL
        // ======================
        if (interaction.isModalSubmit()) {

            if (interaction.customId === "registro_modal") {

                const nome = interaction.fields.getTextInputValue("nome");
                const idCidade = interaction.fields.getTextInputValue("idcidade");
                const telefone = interaction.fields.getTextInputValue("telefone");
                const recrutador =
    interaction.fields.getTextInputValue("recrutador");

                db.setMember(
    interaction.user.id,
    nome,
    idCidade,
    telefone,
    recrutador,
    "pendente"
);
                const staff = await interaction.guild.channels.fetch(config.channels.registroStaff);

                const embed = new EmbedBuilder()
    .setTitle("📋 NOVO REGISTRO")
    .setColor("Yellow")
    .addFields(
        { name: "👤 Nome", value: nome },
        { name: "🆔 ID Cidade", value: idCidade },
        { name: "📱 Telefone", value: telefone },
        { name: "🎖️ Recrutador", value: recrutador },
        { name: "💬 Discord", value: `<@${interaction.user.id}>` }
    );

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`aprovar_${interaction.user.id}`)
                        .setLabel("Aprovar")
                        .setStyle(ButtonStyle.Success),

                    new ButtonBuilder()
                        .setCustomId(`reprovar_${interaction.user.id}`)
                        .setLabel("Reprovar")
                        .setStyle(ButtonStyle.Danger)
                );

                await staff.send({ embeds: [embed], components: [row] });

                await sendLog(
                    new EmbedBuilder()
                        .setTitle("📋 NOVO REGISTRO")
                        .setColor("Blue")
                        .addFields(
                            { name: "Usuário", value: `<@${interaction.user.id}>` }
                        )
                );

                return interaction.reply({
                    content: "Registro enviado!",
                    flags: 64
                });
            }
        }
    });
};