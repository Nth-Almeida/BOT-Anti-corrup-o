const mongoose = require('mongoose');
const { AuditLogEvent } = require('discord.js');
const AntiCorrupcao = require('../data/schema');
const { parseISO } = require('date-fns');

module.exports = {
    name: 'guildMemberUpdate',
    async execute(oldMember, newMember, client) {
        const tagRoleId = process.env.TAG_CONTA_DIAS_ROLE_ID;

        // Verificar se o membro recebeu a tag
        const hadRoleBefore = oldMember.roles.cache.has(tagRoleId);
        const hasRoleNow = newMember.roles.cache.has(tagRoleId);

        if (!hadRoleBefore && hasRoleNow) {
            const guild = newMember.guild;
            try {
                const fetchedLogs = await guild.fetchAuditLogs({
                    limit: 1,
                    type: AuditLogEvent.MemberRoleUpdate,
                });

                const roleLog = fetchedLogs.entries.find(
                    entry =>
                        entry.target.id === newMember.id &&
                        entry.changes.some(change => change.key === '$add' && change.new.includes(tagRoleId))
                );

                if (roleLog) {
                    const date = roleLog.createdAt; // Armazenar diretamente como objeto Date
                    const userId = newMember.id;

                    let userEntry = await AntiCorrupcao.findOne({ userId });

                    if (userEntry) {
                        console.log(`Usuário já existe no banco, atualizando a data de ingresso.`);
                        userEntry.dateJoined = date;
                        await userEntry.save();
                    } else {
                        console.log(`Usuário não encontrado no banco, criando uma nova entrada.`);
                        userEntry = new AntiCorrupcao({
                            userId,
                            dateJoined: date,
                            status: 'Indefinido',
                        });
                        await userEntry.save();
                    }

                    console.log(`Data de ingresso registrada para ${newMember.user.tag}: ${date}`);
                } else {
                    console.log('Log de auditoria para a atribuição da tag não encontrado.');
                }
            } catch (error) {
                console.error(`Erro ao acessar os registros de auditoria: ${error.message}`);
            }
        }
    },
};
