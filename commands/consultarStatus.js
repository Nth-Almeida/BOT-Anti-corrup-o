const { EmbedBuilder } = require('discord.js');
const AntiCorrupcao = require('../data/schema');

module.exports = {
    name: 'consultarStatus',
    async execute(interaction, client) {
        if (interaction.customId === 'consultar_status') {
            const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
            const userEntry = await AntiCorrupcao.findOne({ userId: memberId });

            if (!userEntry) {
                return interaction.reply({ content: '⚠️ Nenhuma informação encontrada para este usuário.', ephemeral: true });
            }

            const totalAprovado = userEntry.history ? userEntry.history.filter(entry => entry.status === 'Aprovado').length : 0;
            const totalNegado = userEntry.totalNegado || 0;
            const totalConvertido = userEntry.totalConvertido || 0;

            // Formatar o histórico de uma maneira mais visualmente agradável
            const historyText = userEntry.history && userEntry.history.length > 0
                ? userEntry.history.map(h => 
                    `**• ${h.status === 'Aprovado' ? '🟢 Aprovado' : h.status === 'Negado' ? '🔴 Negado' : '🔄 Convertido'}**\n` +
                    `**Por:** <@${h.changedBy}>\n` +
                    `**Data:** ${h.date.toLocaleString('pt-BR')}\n`
                ).join('\n')
                : 'Nenhum histórico encontrado';

            // Garantir que todos os valores sejam strings válidas
            const rg = userEntry.rg || 'RG não encontrado';
            const dateJoined = userEntry.dateJoined || 'Data não encontrada';
            const status = userEntry.status || 'Status não encontrado';

            // Validação dos valores antes de passá-los para addFields
            const fields = [
                { name: '👤 **QRA**', value: `<@${memberId}>`, inline: true },
                { name: '🆔 **RG**', value: rg.toString(), inline: true },
                { name: '📅 **Data de Ingresso**', value: dateJoined.toString(), inline: true },
                { name: '📊 **Status Atual**', value: status.toString(), inline: true },
                { name: '✅ **Total Aprovado**', value: totalAprovado.toString(), inline: true },
                { name: '❌ **Total Negado**', value: totalNegado.toString(), inline: true },
                { name: '🔄 **Total Convertido**', value: totalConvertido.toString(), inline: true },
                { name: '📝 **Histórico**', value: historyText.toString(), inline: false }
            ];

            const statusEmbed = new EmbedBuilder()
                .setColor(0x00ADEF)
                .setTitle(`🔍 Status de Anti-Corrupção para ${interaction.message.embeds[0].fields[0].value}`)
                .setDescription('Aqui estão as informações encontradas:')
                .addFields(fields)
                .setTimestamp();

            await interaction.reply({ embeds: [statusEmbed], ephemeral: true });
        }
    }
};
