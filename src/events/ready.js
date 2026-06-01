const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const config = require("../config");

module.exports = (client) => {

    client.once("ready", async () => {

        console.log(`Bot online: ${client.user.tag}`);
        console.log("READY EVENT EXECUTADO");

        try {
            const channel = await client.channels.fetch(config.channels.registroPublico);

            if (!channel) {
                console.log("Canal de registro público não encontrado");
                return;
            }

            console.log("Canal encontrado:", channel.name);

            const embed = new EmbedBuilder()
                .setTitle("🔰 Tropa do Sete - Registro")
                .setDescription("Clique no botão abaixo para iniciar seu registro na facção.")
                .setColor("Green");

            const button = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId("registro_form")
                    .setLabel("📋 Fazer Registro")
                    .setStyle(ButtonStyle.Success)
            );

            await channel.send({
                embeds: [embed],
                components: [button]
            });

            console.log("Mensagem de registro enviada com sucesso");

        } catch (err) {
            console.log("ERRO NO READY:", err);
        }
    });

    client.once("ready", async () => {

    console.log("READY OK");

    const logChannelId = config.logs?.registro;
    console.log("LOG CHANNEL ID:", logChannelId);

    const logChannel = await client.channels.fetch(logChannelId).catch(err => {
        console.log("ERRO AO BUSCAR CANAL:", err);
        return null;
    });

    console.log("CANAL LOG:", logChannel?.name);

    if (!logChannel) return;

    await logChannel.send("🧪 TESTE LOG FUNCIONANDO");
});
};