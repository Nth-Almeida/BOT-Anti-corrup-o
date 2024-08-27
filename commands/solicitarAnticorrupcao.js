const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
    name: 'anticorrupcao',
    description: 'Solicitar Anti-Corrupção',
    async execute(message, args) {
        const embed = new EmbedBuilder()
            .setColor(0x1E90FF)  // Azul vibrante para dar mais destaque
            .setTitle('<a:x_:1102432208402251866> **Solicitação de Anti-Corrupção**')
            .setDescription('🔍 **Revise os requisitos abaixo e clique no botão para solicitar a análise.**\n\n'
                            + '**Por favor, certifique-se de atender a todos os requisitos antes de solicitar.**')
            .addFields(
                { 
                    name: '📝 **Requisitos**', 
                    value: 'Para solicitar a tag "anti-corrupção", é necessário cumprir os seguintes critérios:',
                    inline: false 
                },
                { 
                    name: '📅 **Atividade**', 
                    value: '⏳ É obrigatório ter, no mínimo, 8 dias de atividade contínua na polícia antes de solicitar o "anti-corrupção". Solicitações feitas antes desse prazo serão automaticamente negadas.',
                    inline: false 
                },
                { 
                    name: '🎖️ **Promoção**', 
                    value: '📈 A tag "anti-corrupção" é um requisito obrigatório para ser promovido a uma patente superior dentro da corporação.',
                    inline: false 
                },
                { 
                    name: '🚫 **Proibições**', 
                    value: '❌ É estritamente proibido realizar revistas e transferir itens diretamente ao seu próprio inventário, prática conhecida como "Caixa 2".',
                    inline: false 
                },
                { 
                    name: '⚠️ **Conduta**', 
                    value: '⚖️ É proibido coletar itens do chão, aceitar itens de terceiros, ou armazenar itens ilegais em veículos ou residências. Essas práticas resultam em penalidades severas, incluindo exoneração.',
                    inline: false 
                },
                { 
                    name: '📋 **Procedimento**', 
                    value: '🔗 Utilize sempre o comando `/apreender` para confiscar itens de forma legal. Este é o procedimento sancionado para lidar com bens apreendidos durante operações policiais.',
                    inline: false 
                }
            )
            .setThumbnail('https://cdn.pixabay.com/animation/2023/09/19/12/29/12-29-20-862_512.gif') // Imagem principal (um GIF para atrair atenção)
            .setFooter({ text: '🤖 Copyright ® 2024 Nathan ✅ ' })
            .setTimestamp();

        const anticorrupcaoButton = new ButtonBuilder()
            .setCustomId('solicitar_anticorrupcao')
            .setLabel('Solicitar Anti-Corrupção')
            .setStyle(ButtonStyle.Primary)
            .setEmoji('1263277914775097404'); // Emoji ID que você deseja usar
        
        const row = new ActionRowBuilder().addComponents(anticorrupcaoButton);

        await message.reply({ embeds: [embed], components: [row] });
    },
    async interaction(interaction) {
        // Coloque a lógica que você deseja para essa interação aqui
    }
};
