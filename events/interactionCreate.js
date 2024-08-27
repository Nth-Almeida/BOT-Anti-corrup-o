const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, AttachmentBuilder } = require('discord.js');
const AntiCorrupcao = require('../data/schema');
const getRG = require('../utils/getRG');
const adicionarImagem = require('../commands/adicionarImagem');
const consultarStatus = require('../commands/consultarStatus');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isButton()) {
            const { customId, member } = interaction;

            if (customId === 'solicitar_anticorrupcao') {
                const userId = member.id;
                let userEntry = await AntiCorrupcao.findOne({ userId });

                const rg = getRG(member.displayName);

                if (!userEntry) {
                    userEntry = new AntiCorrupcao({
                        userId,
                        rg: rg,
                        dateJoined: new Date(),
                        status: 'Pendente',
                        images: [],
                        totalNegado: 0,
                        totalConvertido: 0,
                        totalAprovado: 0
                    });
                    await userEntry.save();
                } else {
                    if (!userEntry.rg) {
                        userEntry.rg = rg;
                        await userEntry.save();
                    }
                }

                const embed = new EmbedBuilder()
                    .setColor(0x3498DB) // Um tom agradável de azul
                    .setTitle('🛡️ **Solicitação de Anti-Corrupção** 🛡️')
                    .setDescription('**A seguir estão os detalhes completos da solicitação:**')
                    .addFields(
                        { name: '👤 **Solicitante (QRA)**', value: member.toString(), inline: true },
                        { name: '🆔 **RG**', value: rg ? `**${rg}**` : '⚠️ **RG não encontrado**', inline: true },
                        { name: '📅 **Data de Ingresso na Polícia**', value: `**${new Date(userEntry.dateJoined).toLocaleDateString('pt-BR')}**`, inline: false },
                        { name: '📂 **Ação Necessária**', value: '[🔗 **Verificação de Logs Fusion Host**](https://link-do-log)', inline: false },
                        { name: '🚨 **Histórico de Conduta**', value: '📜 **O jogador apresenta registros de conduta inadequada. É necessário uma análise detalhada.**', inline: false },
                        { name: '⚖️ **Gravidade do Caso**', value: '⚠️ **Caso considerado grave, com risco de exoneração.**', inline: false }
                    )
                    .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 1024 }))
                    .setFooter({ text: 'Solicitação enviada em', iconURL: client.user.displayAvatarURL({ dynamic: true }) })
                    .setTimestamp();

                const approveButton = new ButtonBuilder()
                    .setCustomId('aprovar_anticorrupcao')
                    .setLabel('✅ Aprovar')
                    .setStyle(ButtonStyle.Success);

                const denyButton = new ButtonBuilder()
                    .setCustomId('negar_anticorrupcao')
                    .setLabel('❌ Negar')
                    .setStyle(ButtonStyle.Danger)
                    .setDisabled(true);  // Inicialmente desabilitado

                const addImageButton = new ButtonBuilder()
                    .setCustomId('adicionar_imagem')
                    .setLabel('🖼️ Adicionar Imagem')
                    .setStyle(ButtonStyle.Secondary);

                const row = new ActionRowBuilder().addComponents(approveButton, denyButton, addImageButton);

                const logChannel = client.channels.cache.get(process.env.LOG_CHANNEL_ID);

                if (logChannel) {
                    await logChannel.send({ embeds: [embed], components: [row] });
                    await interaction.reply({ content: '🚀 Sua solicitação foi enviada para análise.', ephemeral: true });
                } else {
                    await interaction.reply({ content: '⚠️ Não foi possível encontrar o canal de log.', ephemeral: true });
                }
            }

            if (customId === 'adicionar_imagem') {
                await adicionarImagem.execute(interaction);
            }

            if (customId === 'negar_anticorrupcao') {
                const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
                const member = interaction.guild.members.cache.get(memberId);

                const role = interaction.guild.roles.cache.get(process.env.CORRUPCAO_ATIVA_ROLE_ID);
                await member.roles.add(role);

                const userEntry = await AntiCorrupcao.findOne({ userId: memberId });
                if (userEntry) {
                    const logChannel = client.channels.cache.get(process.env.CORRUPCAO_ATIVA_LOG_CHANNEL_ID);
                    if (!logChannel) {
                        return interaction.reply({ content: '⚠️ Canal de log para Corrupção Ativa não encontrado.', ephemeral: true });
                    }

                    const consultaEmbed = new EmbedBuilder()
                        .setColor(0xFF0000)
                        .setTitle(`🚨 Anti-Corrupção Negado para ${member.user.tag}`)
                        .addFields(
                            { name: '👤 **QRA**', value: `<@${memberId}>`, inline: false },
                            { name: '🆔 **RG**', value: userEntry.rg || 'RG não encontrado', inline: false },
                            { name: '📅 **Data de Ingresso**', value: new Date(userEntry.dateJoined).toLocaleDateString('pt-BR') || 'Data não encontrada', inline: false }
                        )
                        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 1024 }))
                        .setFooter({ text: 'Informações enviadas em', iconURL: client.user.displayAvatarURL({ dynamic: true }) })
                        .setTimestamp();

                    const converterButton = new ButtonBuilder()
                        .setCustomId('converter_corrupcao')
                        .setLabel('🔄 Converter para Anti-Corrupção')
                        .setStyle(ButtonStyle.Primary);

                    const consultarButton = new ButtonBuilder()
                        .setCustomId('consultar_status')
                        .setLabel('🔍 Consultar Status')
                        .setStyle(ButtonStyle.Secondary);

                    const actionRow = new ActionRowBuilder().addComponents(converterButton, consultarButton);

                    await logChannel.send({ embeds: [consultaEmbed], components: [actionRow] });

                    // Dividindo os anexos em grupos de até 10
                    const maxAttachmentsPerMessage = 10;
                    const attachments = userEntry.images.map((image, index) => new AttachmentBuilder(image.url, { name: `image${index + 1}.png` }));
                    const messageIds = []; // Para armazenar os IDs das mensagens enviadas

                    for (let i = 0; i < attachments.length; i += maxAttachmentsPerMessage) {
                        const attachmentChunk = attachments.slice(i, i + maxAttachmentsPerMessage);
                        const message = await logChannel.send({ files: attachmentChunk });
                        messageIds.push(message.id); // Armazena o ID da mensagem
                    }

                    userEntry.status = 'Negado';
                    userEntry.totalNegado += 1;
                    userEntry.history.push({
                        status: 'Corrupção ativa',
                        changedBy: interaction.user.id,
                        date: new Date()
                    });
                    userEntry.messageIds = messageIds; // Armazena os IDs das mensagens no banco
                    await userEntry.save();
                }

                // Editar a mensagem original para remover os botões, mas manter a embed
                await interaction.message.edit({ components: [] });
            }

            if (customId === 'aprovar_anticorrupcao') {
                const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
                const member = interaction.guild.members.cache.get(memberId);
            
                const role = interaction.guild.roles.cache.get(process.env.ANTI_CORRUPCAO_ROLE_ID);
                await member.roles.add(role);
            
                const userEntry = await AntiCorrupcao.findOne({ userId: memberId });
                if (userEntry) {
                    userEntry.status = 'Aprovado';
                    userEntry.totalAprovado += 1;
                    userEntry.history.push({
                        status: 'Aprovado',
                        changedBy: interaction.user.id,
                        date: new Date()
                    });
                    await userEntry.save();
                }
            
                // Editar a mensagem original para remover os botões, mas manter a embed
                await interaction.message.edit({ components: [] });
            
                await interaction.reply({ content: '✅ Solicitação aprovada com sucesso.', ephemeral: true });
            }
            
            if (customId === 'converter_corrupcao') {
                const memberId = interaction.message.embeds[0].fields[0].value.match(/\d+/)[0];
                const member = interaction.guild.members.cache.get(memberId);
            
                const antiCorrupcaoRole = interaction.guild.roles.cache.get(process.env.ANTI_CORRUPCAO_ROLE_ID);
            
                if (member && antiCorrupcaoRole) {
                    // Remove a role de Corrupção Ativa e adiciona a role de Anti-Corrupção
                    const corrupcaoAtivaRole = interaction.guild.roles.cache.get(process.env.CORRUPCAO_ATIVA_ROLE_ID);
                    if (member.roles.cache.has(corrupcaoAtivaRole.id)) {
                        await member.roles.remove(corrupcaoAtivaRole);
                    }
                    await member.roles.add(antiCorrupcaoRole);
            
                    // Atualiza o status do usuário no banco de dados
                    const userEntry = await AntiCorrupcao.findOne({ userId: memberId });
                    if (userEntry) {
                        // Limpa as imagens no banco de dados
                        userEntry.images = [];
                        userEntry.status = 'Aprovado';
                        userEntry.history.push({
                            status: 'Convertido',
                            changedBy: interaction.user.id,
                            date: new Date()
                        });
                        await userEntry.save();
            
                        // Remover as mensagens que contêm as imagens
                        const logChannel = client.channels.cache.get(process.env.CORRUPCAO_ATIVA_LOG_CHANNEL_ID);
                        if (logChannel && userEntry.messageIds) {
                            for (const messageId of userEntry.messageIds) {
                                try {
                                    const message = await logChannel.messages.fetch(messageId);
                                    if (message) {
                                        await message.delete(); // Deleta a mensagem do canal
                                    }
                                } catch (error) {
                                    if (error.code !== 10008) {
                                        console.error('Erro ao deletar a mensagem:', error);
                                    }
                                }
                            }
                        }
                        // Limpa os IDs de mensagens salvos no banco de dados após deletar
                        userEntry.messageIds = [];
                        await userEntry.save();
                    }
            
                    // Atualiza a mensagem original para incluir o emoji de check na embed e mudar a cor para verde
                    const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
                        .setTitle(`✅ ${interaction.message.embeds[0].title}`)
                        .setColor(0x00FF00); // Mudar a cor para verde
            
                    await interaction.message.edit({ embeds: [updatedEmbed], components: [] });
            
                    await interaction.reply({ content: '✅ A tag foi convertida para Anti-Corrupção com sucesso e as imagens foram removidas do banco de dados.', ephemeral: true });
                } else {
                    await interaction.reply({ content: '⚠️ Erro ao converter a tag. Verifique se o membro e as roles estão corretos.', ephemeral: true });
                }
            }
            
            if (customId === 'consultar_status') {
                await consultarStatus.execute(interaction, client);
            }
        }
    },
};
