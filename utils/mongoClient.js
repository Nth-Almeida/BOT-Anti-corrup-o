const mongoose = require('mongoose');

// Conecta ao MongoDB usando a URI fornecida no arquivo .env
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Conectado ao MongoDB'))
    .catch(err => console.error('Erro ao conectar ao MongoDB', err));

// Exporta a instância do Mongoose para que possa ser usada em outras partes do projeto
module.exports = mongoose;
