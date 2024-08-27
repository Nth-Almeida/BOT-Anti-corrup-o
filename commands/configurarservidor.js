const { SlashCommandBuilder } = require('@discordjs/builders');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('configurarservidor')
    .setDescription('Configura o servidor com roles e canais necessários.')
    .addRoleOption(option =>
      option.setName('anti_corrupcao_role')
        .setDescription('Role para anti-corrupção')
        .setRequired(true))
    .addRoleOption(option =>
      option.setName('corrupcao_ativa_role')
        .setDescription('Role para corrupção ativa')
        .setRequired(true))
    .addChannelOption(option =>
      option.setName('log_channel')
        .setDescription('Canal para logs')
        .setRequired(true)),
  async execute(interaction) {
    const antiCorrupcaoRole = interaction.options.getRole('anti_corrupcao_role');
    const corrupcaoAtivaRole = interaction.options.getRole('corrupcao_ativa_role');
    const logChannel = interaction.options.getChannel('log_channel');

    // Salvar as configurações em algum lugar, por exemplo, no banco de dados ou cache
    // Supondo que você esteja usando um sistema de armazenamento como um banco de dados

    // Aqui você pode fazer atualizações e notificações conforme necessário
    await interaction.reply(`Configurações aplicadas!\nRole Anti-Corrupção: ${antiCorrupcaoRole}\nRole Corrupção Ativa: ${corrupcaoAtivaRole}\nCanal de Logs: ${logChannel}`);
  },
};
