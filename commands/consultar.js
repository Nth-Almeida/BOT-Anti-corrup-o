const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const AntiCorrupcao = require('../data/schema');

module.exports = {
    name: 'consultarCorrupcao',
    description: 'Lista todos os usuários com Corrupção Ativa e permite consultar detalhes',
    async execute(message, args) {
        const usuariosCorrupcaoAtiva = await AntiCorrupcao.find({ status: 'Negado' });

        if (usuariosCorrupcaoAtiva.length === 0) {
            return message.reply('Não há usuários com Corrupção Ativa no momento.');
        }

        for (const usuario of usuariosCorrupcaoAtiva) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle(`🚨 Usuário: ${usuario.userId}`)
                .setDescription('Clique no botão abaixo para consultar detalhes.')
                .addFields(
                    { name: '👤 **QRA**', value: `<@${usuario.userId}>`, inline: false },
                    { name: '🆔 **RG**', value: usuario.rg || 'RG não encontrado', inline: false }, // Adicionando o RG
                    { name: '📅 **Data de Ingresso**', value: new Date(usuario.dateJoined).toLocaleDateString('pt-BR') || 'Data não encontrada', inline: false }
                )
                .setTimestamp();

            const consultButton = new ButtonBuilder()
                .setCustomId(`consultar_${usuario.userId}`)
                .setLabel('🔍 Consultar')
                .setStyle(ButtonStyle.Primary);

            const row = new ActionRowBuilder().addComponents(consultButton);

            await message.channel.send({ embeds: [embed], components: [row] });
        }
    },
};
