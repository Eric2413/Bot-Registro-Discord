const fs = require("fs");
const { Client, GatewayIntentBits } = require("discord.js");
require("dotenv").config();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

// carregar eventos
fs.readdirSync("./src/events").forEach(file => {
    const event = require(`./src/events/${file}`);

    if (typeof event === "function") {
        event(client);
        console.log(`Evento carregado: ${file}`);
    } else {
        console.log(`Evento inválido: ${file}`);
    }
});

client.login(process.env.TOKEN);