// backend/models/Listing.js
// ═══════════════════════════════════════════════════════════════
// COLLECTION : listings
// PATTERNS MongoDB appliqués (cours Mme Younsi Dahbi - EMI S4)
// ═══════════════════════════════════════════════════════════════
//
// WORKLOAD PRINCIPAL :
//   Recherche listings     → Read  5000/sec  ← le plus critique
//   Page détail            → Read  1000/sec
//   Création/modification  → Write 10/heure  (rare)
//
// RÈGLE CLÉ : "données accédées ensemble = stockées ensemble"
//
// ✅ EMBEDDED  — location, photos, pricing, amenities, house_rules
//    Toujours lus quand on affiche un listing → zéro JOIN
//    Critères cours p.20 : accès ensemble ✓  taille maîtrisée ✓
//
// ✅ EXTENDED REFERENCE — host { 4 champs dupliqués }
//    Cours p.22 : évite JOIN users à 5000/sec
//    On ne duplique QUE ce qui est affiché sur chaque carte
//
// ✅ COMPUTED PATTERN — avg_rating, reviews_count
//    Cours p.22 : mis à jour par hook après chaque review
//    Sans ça → aggregate() × 5000/sec = catastrophe
//
// ✅ SUBSET PATTERN — top_reviews [ max 3 ]
//    Cours p.23 : affichage initial sans JOIN vers collection reviews
//
// ❌ PAS d'embedding pour reviews :
//    Cardinalité élevée → anti-pattern Unbounded Arrays (cours p.24)
// ═══════════════════════════════════════════════════════════════

const mongoose = require('mongoose');

// ── Sous-schémas embedded ───────────────────────────────────────────────────
const PhotoSchema = new mongoose.Schema({
  url:      { type: String, required: true },
  caption:  String,
  is_cover: { type: Boolean, default: false }
}, { _id: false });

const PricingSchema = new mongoose.Schema({
  per_night:        { type: Number, required: true },
  cleaning_fee:     { type: Number, default: 0 },
  service_fee_pct:  { type: Number, default: 14 },
  currency:         { type: String, default: 'MAD' },
  min_nights:       { type: Number, default: 1 },
  max_nights:       { type: Number, default: 365 },
  weekly_discount:  { type: Number, default: 0 },
  monthly_discount: { type: Number, default: 0 }
}, { _id: false });

// EXTENDED REFERENCE : seulement les 4 champs affichés sur chaque carte listing
const HostRefSchema = new mongoose.Schema({
  _id:          { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name:         String,
  avatar:       String,
  avg_rating:   Number,
  is_superhost: { type: Boolean, default: false }
}, { _id: false });

// SUBSET PATTERN : top 3 reviews seulement
const TopReviewSchema = new mongoose.Schema({
  reviewer_name:   String,
  reviewer_avatar: String,
  rating:          Number,
  comment:         { type: String, maxlength: 200 },
  created_at:      Date
}, { _id: false });

// ── Schéma principal ────────────────────────────────────────────────────────
const listingSchema = new mongoose.Schema({

  // REFERENCING : source de vérité complète de l'hôte
  host_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  // EXTENDED REFERENCE PATTERN (cours p.22)
  host: { type: HostRefSchema, required: true },

  title:       { type: String, required: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 2000 },
  type: {
    type: String,
    enum: ['apartment','house','villa','riad','studio','room','guesthouse'],
    required: true
  },
  status:     { type: String, enum: ['active','inactive','draft'], default: 'draft' },
  max_guests: { type: Number, required: true, min: 1 },
  bedrooms:   { type: Number, default: 1 },
  beds:       { type: Number, default: 1 },
  bathrooms:  { type: Number, default: 1 },

  // EMBEDDED : location (cours p.20 — toujours lu avec listing)
  location: {
    address:     { type: String, required: true },
    city:        { type: String, required: true },
    region:      String,
    country:     { type: String, default: 'Maroc' },
    postal_code: String,
    coordinates: {
      type:   { type: String, enum: ['Point'], default: 'Point' },
      coords: { type: [Number], required: true }
    },
    show_exact: { type: Boolean, default: false }
  },

  // EMBEDDED : photos, max 30 → anti Unbounded Array (cours p.24)
  photos: {
    type: [PhotoSchema],
    validate: { validator: arr => arr.length <= 30, message: 'Max 30 photos' }
  },

  // EMBEDDED : amenities (simple tableau de strings borné)
  amenities: {
    type: [String],
    enum: ['wifi','parking','pool','gym','kitchen','ac','tv','washer',
           'dryer','workspace','hot_tub','bbq','ev_charger','breakfast',
           'security_cam','smoke_alarm','first_aid','fire_extinguisher']
  },

  // EMBEDDED : pricing (cours p.20 — toujours affiché, mis à jour ensemble)
  pricing: { type: PricingSchema, required: true },

  // EMBEDDED : house_rules (1-1, taille fixe)
  house_rules: {
    check_in_from: { type: String, default: '15:00' },
    check_out_by:  { type: String, default: '11:00' },
    smoking:       { type: Boolean, default: false },
    pets:          { type: Boolean, default: false },
    parties:       { type: Boolean, default: false },
    children:      { type: Boolean, default: true },
    custom_rules:  { type: String, maxlength: 500 }
  },

  // COMPUTED PATTERN (cours p.22) — mis à jour via hook dans Review.js
  avg_rating:    { type: Number, default: 0, min: 0, max: 5 },
  reviews_count: { type: Number, default: 0 },

  // SUBSET PATTERN (cours p.23) — max 3 meilleures reviews
  top_reviews: {
    type: [TopReviewSchema],
    validate: { validator: arr => arr.length <= 3, message: 'Max 3 top reviews' }
  },

  blocked_dates: [Date],

}, { timestamps: true });

// ── Index pour workload 5000/sec ────────────────────────────────────────────
listingSchema.index({ 'location.coordinates': '2dsphere' });
listingSchema.index({ 'location.city': 1, status: 1 });
listingSchema.index({ 'pricing.per_night': 1 });
listingSchema.index({ avg_rating: -1 });
listingSchema.index({ host_id: 1 });

module.exports = mongoose.model('Listing', listingSchema);
