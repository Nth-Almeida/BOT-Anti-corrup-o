const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const AntiCorrupcao = require('../data/schema');

module.exports = {
    name: 'converterCorrupcao',
    async execute(interaction, client) {
        const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
        const member = interaction.guild.members.cache.get(memberId);

        const corrupcaoRole = interaction.guild.roles.cache.get(process.env.CORRUPCAO_ATIVA_ROLE_ID);
        const antiCorrupcaoRole = interaction.guild.roles.cache.get(process.env.ANTI_CORRUPCAO_ROLE_ID);

        if (member.roles.cache.has(corrupcaoRole.id)) {
            await member.roles.remove(corrupcaoRole);
        }

        if (!member.roles.cache.has(antiCorrupcaoRole.id)) {
            await member.roles.add(antiCorrupcaoRole);
        }

        const userEntry = await AntiCorrupcao.findOne({ userId: memberId });
        if (userEntry) {
            userEntry.status = 'Aprovado';
            userEntry.history.push({
                status: 'Convertido',
                changedBy: interaction.user.id,
                date: new Date()
            });
            userEntry.totalConvertido = (userEntry.totalConvertido || 0) + 1;
            await userEntry.save();
        }

        // Excluir a mensagem original com a embed e as imagens
        await interaction.message.delete();

        await interaction.reply({ content: '✅ A tag foi convertida para Anti-Corrupção com sucesso e as informações foram removidas.', ephemeral: true });
    }
};
