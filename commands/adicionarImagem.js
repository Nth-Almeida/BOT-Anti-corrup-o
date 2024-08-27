const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const AntiCorrupcao = require('../data/schema');

module.exports = {
    name: 'adicionarImagem',
    async execute(interaction) {
        const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
        console.log(`Membro ID extraído: ${memberId}`);

        await interaction.reply({
            content: '📷 Por favor, envie até 10 imagens relacionadas à solicitação negada. Use CTRL+V ou faça upload direto do seu computador. Envie `cancelar` para abortar.',
            ephemeral: true
        });

        const filter = response => {
            return response.attachments.size > 0 || response.content.toLowerCase() === 'cancelar';
        };

        const collector = interaction.channel.createMessageCollector({ filter, max: 10, time: 60000 });

        collector.on('collect', async msg => {
            if (msg.content.toLowerCase() === 'cancelar') {
                collector.stop('cancelled');
                return;
            }

            const imageUrls = msg.attachments.map(att => att.url);
            console.log(`Imagens recebidas: ${imageUrls}`);

            try {
                const userEntry = await AntiCorrupcao.findOne({ userId: memberId });
                if (userEntry) {
                    imageUrls.forEach(url => {
                        userEntry.images.push({ url });
                    });
                    await userEntry.save();

                    const originalMessage = interaction.message;
                    const row = originalMessage.components[0];

                    if (row) {
                        const updatedRow = ActionRowBuilder.from(row).setComponents(
                            row.components.map(btn => {
                                if (btn.customId === 'negar_anticorrupcao') {
                                    return ButtonBuilder.from(btn).setDisabled(false);
                                }
                                return btn;
                            })
                        );

                        await originalMessage.edit({ components: [updatedRow] });
                    }

                    const fetchedMessage = await msg.channel.messages.fetch(msg.id, { force: true }).catch(() => null);

                    if (fetchedMessage) {
                        setTimeout(async () => {
                            await fetchedMessage.delete().catch(console.error);
                        }, 9000);
                    } else {
                        console.error('A mensagem não pôde ser encontrada ou já foi excluída.');
                    }
                } else {
                    console.error('Usuário não encontrado no banco de dados.');
                    await msg.reply({ content: 'Erro ao encontrar o usuário no banco de dados.', ephemeral: true });
                }
            } catch (error) {
                console.error(`Erro ao processar a imagem: ${error.message}`);
                await msg.reply({ content: 'Erro ao processar as imagens.', ephemeral: true });
            }
        });
    }
};
