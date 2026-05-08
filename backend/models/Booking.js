const mongoose = require('mongoose');

/**
 * COLLECTION : bookings
 * =====================
 * WORKLOAD :
 *   - Créer réservation         → Write 50/sec
 *   - Lire réservations user    → Read  100/sec
 *   - Confirmer/annuler         → Write 20/sec
 *
 * CHOIX DE MODÉLISATION :
 * ──────────────────────
 * ✅ REFERENCING — listing_id, guest_id, host_id :
 *    Ces entités évoluent indépendamment (nom user peut changer, listing peut
 *    être modifié). Source unique de vérité.
 *    Critères cours : indépendance ✓, mise à jour séparée ✓
 *
 * ✅ EMBEDDED — pricing_snapshot { } :
 *    ⚠️  PATTERN CRITIQUE : photographier le prix AU MOMENT de la réservation.
 *    Le prix du listing peut changer après la réservation.
 *    Si on référençait → on lirait le prix actuel, pas celui payé !
 *    Critères cours : "données archivées ensemble" ✓, historique figé ✓
 *    Exemple du cours (p.20) : "Archivage → Embedding"
 *
 * ✅ EXTENDED REFERENCE PATTERN — listing_snapshot, guest_snapshot :
 *    Cours p.22 : dupliquer les champs affichés dans la liste des réservations.
 *    Évite JOIN vers listing/user pour afficher "Mes réservations".
 *    Workload "Mes réservations" : 100/sec → justifie la dénormalisation.
 *
 * ✅ EMBEDDED — payment { } :
 *    Données de paiement liées à cette résa uniquement. Archivées ensemble.
 */

const PricingSnapshotSchema = new mongoose.Schema({
  // Snapshot figé au moment de la réservation
  per_night:       { type: Number, required: true },
  cleaning_fee:    { type: Number, default: 0 },
  service_fee:     { type: Number, default: 0 },  // montant calculé
  total_price:     { type: Number, required: true },
  currency:        { type: String, default: 'MAD' },
  nights:          { type: Number, required: true },
  snapshot_date:   { type: Date, default: Date.now }  // date de la prise de snapshot
}, { _id: false });

// EXTENDED REFERENCE : champs affichés dans "Mes réservations"
const ListingSnapshotSchema = new mongoose.Schema({
  title:      String,
  cover_photo:String,
  city:       String,
  type:       String
}, { _id: false });

const GuestSnapshotSchema = new mongoose.Schema({
  name:   String,
  avatar: String,
  phone:  String
}, { _id: false });

const bookingSchema = new mongoose.Schema({

  // ── REFERENCING ──────────────────────────────────────────────────────────
  listing_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
    // Source de vérité pour données complètes du listing
  },
  guest_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Source de vérité pour données complètes du guest
  },
  host_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Dénormalisé pour requêtes côté hôte sans JOIN listing
  },

  // ── EXTENDED REFERENCE PATTERNS ──────────────────────────────────────────
  // Cours p.22 : éviter JOIN pour affichage "Mes réservations"
  listing_snapshot: ListingSnapshotSchema,
  guest_snapshot:   GuestSnapshotSchema,

  // ── Dates ─────────────────────────────────────────────────────────────────
  check_in:  { type: Date, required: true },
  check_out: { type: Date, required: true },
  guests_count: {
    adults:   { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    infants:  { type: Number, default: 0 }
  },

  // ── EMBEDDED : pricing_snapshot ──────────────────────────────────────────
  // ⚠️  Pattern cours p.20 "Archivage ensemble" : prix figé à la réservation.
  // Si listing.pricing change après → ce snapshot reste intact.
  pricing_snapshot: { type: PricingSnapshotSchema, required: true },

  // ── Statut ────────────────────────────────────────────────────────────────
  status: {
    type: String,
    enum: ['pending','confirmed','cancelled_guest','cancelled_host','completed'],
    default: 'pending'
  },
  cancellation_reason: String,

  // ── EMBEDDED : payment ───────────────────────────────────────────────────
  // Données de paiement spécifiques à cette réservation, archivées ensemble.
  payment: {
    method:        { type: String, enum: ['card','cash','transfer'], default: 'card' },
    status:        { type: String, enum: ['pending','paid','refunded'], default: 'pending' },
    transaction_id:String,
    paid_at:       Date,
    refund_amount: { type: Number, default: 0 }
  },

  // REFERENCING implicite → Review dans collection séparée (1-1 avec booking)
  has_review: { type: Boolean, default: false },

  special_requests: { type: String, maxlength: 500 },
  created_at: { type: Date, default: Date.now }

}, { timestamps: false });

// ── Index workload ──────────────────────────────────────────────────────────
bookingSchema.index({ guest_id: 1, created_at: -1 });  // "Mes réservations"
bookingSchema.index({ host_id: 1, status: 1 });        // dashboard hôte
bookingSchema.index({ listing_id: 1, check_in: 1 });   // vérif disponibilité
bookingSchema.index({ check_in: 1, check_out: 1 });    // calendrier

module.exports = mongoose.model('Booking', bookingSchema);
