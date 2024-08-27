const AntiCorrupcao = require('../data/schema');

module.exports = async function getDateOfTag(member) {
    const userId = member.id;
    const userEntry = await AntiCorrupcao.findOne({ userId });

    if (userEntry && userEntry.dateJoined) {
        return userEntry.dateJoined;
    } else {
        return 'Data não encontrada';
    }
};
