const mongoose = require('mongoose');

/**
 * COLLECTION : reviews
 * ====================
 * WORKLOAD :
 *   - Lire 10 avis d'un logement    → Read  800/sec
 *   - Ajouter un avis               → Write 30/sec
 *
 * VOLUMÉTRIE : 500 000 000 reviews (croissance illimitée)
 *
 * POURQUOI UNE COLLECTION SÉPARÉE (REFERENCING) ?
 * ─────────────────────────────────────────────────
 * Critères du cours (p.20-21) :
 *
 * ❌ Cardinalité élevée → NON pour embedding
 *    Un listing populaire peut avoir des milliers de reviews.
 *    Si embedded : document listing = MB → performances dégradées.
 *
 * ❌ Croissance illimitée → NON pour embedding
 *    Cours p.24 anti-pattern "Unbounded Arrays" : éviter les tableaux
 *    sans borne dans un document (dépassement 16MB).
 *
 * ❌ Workload indépendant → NON pour embedding
 *    Reviews lues séparément (pagination, tri, filtres).
 *    Un review n'est pas forcément accédé avec le listing.
 *
 * ❌ Entité indépendante → NON pour embedding
 *    Un reviewer existe indépendamment du listing reviewé.
 *    Cours p.21 : "Un User existe indépendamment des reviews"
 *
 * ✅ SOLUTION : REFERENCING + COMPUTED PATTERN sur Listing
 *    - Reviews = collection séparée, référencées par listing_id
 *    - listing.avg_rating et listing.reviews_count = COMPUTED
 *      mis à jour après chaque review (cours p.22)
 *    - listing.top_reviews = SUBSET des 3 meilleures (cours p.23)
 *
 * ✅ EXTENDED REFERENCE PATTERN — reviewer { _id, name, avatar } :
 *    Cours p.22 : dupliquer les champs affichés dans la liste des reviews.
 *    Évite JOIN vers users pour chaque review affichée.
 */

const ReviewSchema = new mongoose.Schema({

  // ── REFERENCING ──────────────────────────────────────────────────────────
  booking_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true   // 1 review max par réservation
  },
  listing_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
    // Indexé pour récupérer toutes reviews d'un listing (800/sec)
  },
  reviewer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Source de vérité : données complètes reviewer
  },
  host_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Pour reviews reçues par l'hôte → dashboard hôte
  },

  // ── EXTENDED REFERENCE PATTERN ───────────────────────────────────────────
  // Cours p.22 : 3 champs dupliqués pour éviter JOIN à 800/sec
  reviewer: {
    name:    { type: String, required: true },
    avatar:  String,
    member_since: Date  // "Membre depuis 2022" sans JOIN
  },

  // ── EMBEDDED : notes détaillées ──────────────────────────────────────────
  // Relation 1-1, toujours accédées ensemble, taille fixe (6 critères)
  ratings: {
    overall:      { type: Number, required: true, min: 1, max: 5 },
    cleanliness:  { type: Number, min: 1, max: 5 },
    accuracy:     { type: Number, min: 1, max: 5 },
    communication:{ type: Number, min: 1, max: 5 },
    location:     { type: Number, min: 1, max: 5 },
    checkin:      { type: Number, min: 1, max: 5 },
    value:        { type: Number, min: 1, max: 5 }
  },

  comment:    { type: String, required: true, maxlength: 1000 },
  is_public:  { type: Boolean, default: true },

  // Réponse de l'hôte (embedded 1-1, toujours lue avec la review)
  host_response: {
    comment:    String,
    created_at: Date
  },

  created_at: { type: Date, default: Date.now }
});

// ── Index workload 800/sec ──────────────────────────────────────────────────
ReviewSchema.index({ listing_id: 1, created_at: -1 });    // liste reviews listing
ReviewSchema.index({ reviewer_id: 1 });                   // reviews d'un user
ReviewSchema.index({ host_id: 1, created_at: -1 });       // reviews reçues hôte
ReviewSchema.index({ 'ratings.overall': -1 });            // top reviews (subset)

// ── Hook : mise à jour COMPUTED PATTERN après nouvelle review ────────────────
// Cours p.22 : "stocker des valeurs calculées"
ReviewSchema.post('save', async function() {
  const Listing = mongoose.model('Listing');
  const stats = await ReviewSchema.model('Review').aggregate([
    { $match: { listing_id: this.listing_id } },
    { $group: {
      _id: null,
      avg: { $avg: '$ratings.overall' },
      count: { $sum: 1 }
    }}
  ]);
  if (stats.length > 0) {
    await Listing.findByIdAndUpdate(this.listing_id, {
      avg_rating:    Math.round(stats[0].avg * 10) / 10,
      reviews_count: stats[0].count
    });
  }
});

module.exports = mongoose.model('Review', ReviewSchema);
