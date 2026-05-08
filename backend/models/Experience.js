const mongoose = require('mongoose');

/**
 * COLLECTION : experiences  (optionnel - comme Airbnb Experiences)
 * ================================================================
 * WORKLOAD :
 *   - Recherche expériences     → Read  200/sec
 *   - Page détail expérience    → Read  100/sec
 *   - Créer expérience          → Write rare
 *
 * CHOIX DE MODÉLISATION :
 * ──────────────────────
 * Même logique que listings mais volumétrie plus faible.
 *
 * ✅ EMBEDDED — schedule { } :
 *    Disponibilités toujours affichées avec l'expérience.
 *    Taille bornée (créneaux horaires d'une semaine type).
 *
 * ✅ EMBEDDED — location { } :
 *    Toujours affiché, même pattern que listings.
 *
 * ✅ COMPUTED PATTERN — avg_rating, reviews_count :
 *    Même raison que listings.
 *
 * ✅ EXTENDED REFERENCE — host { } :
 *    Même pattern que listings.
 *
 * Collection séparée des listings car :
 *   - Schéma différent (schedule, max_guests/créneau, catégorie)
 *   - Workload différent (recherche par catégorie, pas par dates séjour)
 *   - Permet schéma flexible MongoDB (types différents dans même collection
 *     possible mais séparation ici pour clarté) → cours p.9 schéma flexible
 */

const ScheduleSlotSchema = new mongoose.Schema({
  day_of_week: { type: Number, min: 0, max: 6 },  // 0=Dim, 1=Lun...
  start_time:  String,   // "09:00"
  end_time:    String,   // "12:00"
  available:   { type: Boolean, default: true }
}, { _id: false });

const experienceSchema = new mongoose.Schema({

  // ── REFERENCING ──────────────────────────────────────────────────────────
  host_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // ── EXTENDED REFERENCE ───────────────────────────────────────────────────
  host: {
    _id:         mongoose.Schema.Types.ObjectId,
    name:        String,
    avatar:      String,
    avg_rating:  Number,
    is_superhost:{ type: Boolean, default: false }
  },

  // Champs simples
  title:           { type: String, required: true, maxlength: 100 },
  description:     { type: String, required: true, maxlength: 2000 },
  category:        {
    type: String,
    enum: ['culture','gastronomie','sport','nature','art','musique','bien-etre','technologie'],
    required: true
  },
  duration_hours:  { type: Number, required: true },
  max_guests:      { type: Number, required: true, min: 1, max: 50 },
  price_per_person:{ type: Number, required: true },
  currency:        { type: String, default: 'MAD' },
  language:        [String],
  status:          { type: String, enum: ['active','inactive'], default: 'active' },

  // ── EMBEDDED : location ──────────────────────────────────────────────────
  location: {
    address:  String,
    city:     { type: String, required: true },
    country:  { type: String, default: 'Maroc' },
    coordinates: {
      type:   { type: String, enum: ['Point'], default: 'Point' },
      coords: [Number]
    }
  },

  // ── EMBEDDED : schedule (taille bornée : 7 jours × créneaux) ─────────────
  schedule: {
    type: [ScheduleSlotSchema],
    validate: { validator: arr => arr.length <= 21, message: 'Max 21 créneaux/semaine' }
  },

  // Photos (max 10 pour expérience)
  photos: {
    type: [{ url: String, caption: String }],
    validate: { validator: arr => arr.length <= 10 }
  },

  // Ce qui est inclus / à apporter
  includes:     [String],
  requirements: [String],

  // ── COMPUTED PATTERN ─────────────────────────────────────────────────────
  avg_rating:    { type: Number, default: 0 },
  reviews_count: { type: Number, default: 0 },

  created_at: { type: Date, default: Date.now }
});

experienceSchema.index({ 'location.city': 1, category: 1 });
experienceSchema.index({ 'location.coordinates': '2dsphere' });
experienceSchema.index({ avg_rating: -1 });

module.exports = mongoose.model('Experience', experienceSchema);
