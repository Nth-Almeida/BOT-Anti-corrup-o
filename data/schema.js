const mongoose = require('mongoose');

const antiCorrupcaoSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    rg: { type: String, required: true },
    dateJoined: { type: Date, required: true },
    status: { 
        type: String, 
        enum: ['Indefinido', 'Pendente', 'Aprovado', 'Negado', 'Convertido', 'Removido'], 
        default: 'Indefinido' 
    },
    images: [{ url: String }],
    totalAprovado: { type: Number, default: 0 },
    totalNegado: { type: Number, default: 0 },
    totalConvertido: { type: Number, default: 0 },
    history: [{
        status: String,
        changedBy: String,
        date: Date
    }]
});

module.exports = mongoose.model('AntiCorrupcao', antiCorrupcaoSchema);
