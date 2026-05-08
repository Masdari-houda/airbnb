const mongoose = require('mongoose');

/**
 * COLLECTION : users
 * ==================
 * WORKLOAD PRINCIPAL :
 *   - Lire le profil lors de l'affichage d'un listing  → Read 100/sec
 *   - Authentification                                  → Read 500/sec
 *   - Mise à jour profil                               → Write rare
 *
 * CHOIX DE MODÉLISATION :
 * ──────────────────────
 * ✅ EMBEDDED — identity { } :
 *    Relation 1-1, toujours lu avec l'utilisateur.
 *    Critères cours : Accès ensemble ✓, Archivage ensemble ✓, Taille maîtrisée ✓
 *
 * ✅ EMBEDDED — preferences { } :
 *    Petit objet, lu à chaque session. Pas de croissance.
 *    Critères cours : Simplicité ✓, Mise à jour ensemble ✓
 *
 * ✅ COMPUTED PATTERN — avg_rating_as_host :
 *    Recalculé à chaque nouvelle review reçue.
 *    Évite une agrégation lourde à chaque affichage du profil hôte.
 *    Cours p.22 : "stocker des valeurs calculées"
 *
 * ✅ SUBSET PATTERN — recent_bookings_ids (3 dernières) :
 *    On ne stocke pas tous les booking_ids (croissance illimitée).
 *    Cours p.23 : "stocker seulement une partie des données"
 *    Anti-pattern évité : Unbounded Arrays (cours p.24)
 *
 * ❌ PAS d'embedding pour bookings/reviews :
 *    Croissance illimitée → anti-pattern "Bloated Documents" (cours p.24)
 *    → Referencing vers collections séparées
 */

const userSchema = new mongoose.Schema({
  // Champs simples
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  name:     { type: String, required: true, trim: true },
  avatar:   { type: String, default: null },
  phone:    { type: String, default: null },
  role:     { type: String, enum: ['guest', 'host', 'both'], default: 'guest' },
  is_verified: { type: Boolean, default: false },

  // ── EMBEDDED (1-1) : identity ──────────────────────────────────────────────
  // Critère cours : relation "contient", accès/archivage ensemble, taille fixe
  identity: {
    first_name:   String,
    last_name:    String,
    birth_date:   Date,
    nationality:  String,
    bio:          { type: String, maxlength: 500 },
    languages:    [String],          // ex: ["français", "arabe", "anglais"]
    government_id_verified: { type: Boolean, default: false }
  },

  // ── EMBEDDED (1-1) : preferences ──────────────────────────────────────────
  // Critère cours : lu à chaque session, mise à jour ensemble, taille fixe
  preferences: {
    currency:         { type: String, default: 'MAD' },
    language:         { type: String, default: 'fr' },
    notifications:    {
      email_bookings:  { type: Boolean, default: true },
      sms_messages:    { type: Boolean, default: false },
      promotions:      { type: Boolean, default: true }
    }
  },

  // ── COMPUTED PATTERN : stats hôte ─────────────────────────────────────────
  // Cours p.22 : valeur calculée, mise à jour à chaque nouvelle review
  // Évite db.listings.aggregate([...]) à chaque affichage profil (1000/sec)
  host_stats: {
    avg_rating:       { type: Number, default: 0, min: 0, max: 5 },
    total_reviews:    { type: Number, default: 0 },
    total_listings:   { type: Number, default: 0 },
    response_rate:    { type: Number, default: 0 },  // % réponse messages
    response_time:    { type: String, default: null } // ex: "sous 1h"
  },

  // ── SUBSET PATTERN : 3 dernières réservations ────────────────────────────
  // Cours p.23 : stocker seulement une partie utile
  // Anti-pattern évité : Unbounded Arrays (cours p.24)
  // Pour historique complet → query sur collection bookings
  recent_booking_ids: {
    type: [mongoose.Schema.Types.ObjectId],
    ref: 'Booking',
    validate: { validator: arr => arr.length <= 3, message: 'Max 3 recent bookings' }
  },

  // REFERENCING implicite : bookings, reviews, listings → collections séparées
  // car croissance illimitée → évite "Bloated Documents" (cours p.24)

  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

// Index pour performances workload (500/sec auth)

userSchema.index({ role: 1 });

module.exports = mongoose.model('User', userSchema);
