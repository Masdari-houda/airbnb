// backend/config/db.js
// ─────────────────────────────────────────────────────────
// Connexion MongoDB via Mongoose
// Ce fichier est importé UNE FOIS dans server.js
// ─────────────────────────────────────────────────────────

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // On attend la connexion et on stocke le résultat dans "conn"
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB connecté : ${conn.connection.host}`);
  } catch (error) {
    console.error(`Erreur MongoDB : ${error.message}`);
    process.exit(1); // arrête le serveur si la BD est inaccessible
  }
};

module.exports = connectDB;