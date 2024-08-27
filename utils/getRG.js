module.exports = function getRG(username) {
    const rgRegex = /\|\s*(\d+)/; // Captura os números após "| "
    const match = username.match(rgRegex);
    return match ? match[1] : 'RG não encontrado';
};
