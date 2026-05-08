const mongoose = require('mongoose');

/**
 * COLLECTION : conversations
 * ==========================
 * WORKLOAD :
 *   - Lire une conversation (messages)  → Read  200/sec
 *   - Envoyer un message                → Write 100/sec
 *   - Liste des conversations user      → Read  150/sec
 *
 * VOLUMÉTRIE : 2 000 000 000 messages (croissance très rapide)
 *
 * CHOIX DE MODÉLISATION : BUCKET PATTERN
 * ───────────────────────────────────────
 * Cours p.22 : "Regrouper plusieurs événements dans un seul document
 *              pour réduire le nombre de documents et optimiser lecture/écriture"
 *
 * PROBLÈME si 1 document = 1 message :
 *   → 2 milliards de documents dans la collection
 *   → Chaque lecture de conversation = 100 requêtes séparées
 *   → Index énorme, performances dégradées
 *
 * PROBLÈME si tous messages embedded dans conversation :
 *   → Anti-pattern "Unbounded Arrays" (cours p.24)
 *   → Document dépasse 16MB rapidement
 *
 * SOLUTION : BUCKET PATTERN
 *   → 1 document = 1 bucket de 50 messages max
 *   → Une conversation active = quelques buckets
 *   → Lecture paginée naturelle (1 bucket = 1 page)
 *
 * ✅ REFERENCING — participants [ ] :
 *    Users existent indépendamment, mis à jour séparément.
 *    Critères cours : indépendance ✓
 *
 * ✅ EXTENDED REFERENCE — participants_info [ ] :
 *    Cours p.22 : dupliquer name+avatar pour afficher la liste
 *    des conversations sans JOIN.
 *
 * ✅ COMPUTED PATTERN — message_count, unread_count :
 *    Cours p.22 : évite COUNT() à chaque affichage de la liste.
 */

const MessageSchema = new mongoose.Schema({
  sender_id:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sender_name: String,       // EXTENDED REFERENCE : évite JOIN pour affichage
  text:        { type: String, required: true, maxlength: 2000 },
  type:        { type: String, enum: ['text','image','booking_request','system'], default: 'text' },
  is_read:     { type: Boolean, default: false },
  sent_at:     { type: Date, default: Date.now }
}, { _id: true });

const conversationSchema = new mongoose.Schema({

  // ── REFERENCING ──────────────────────────────────────────────────────────
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
    // Source de vérité : données complètes user
  }],

  // ── EXTENDED REFERENCE PATTERN ───────────────────────────────────────────
  // Cours p.22 : name+avatar dupliqués pour liste conversations sans JOIN
  participants_info: [{
    user_id: mongoose.Schema.Types.ObjectId,
    name:    String,
    avatar:  String
  }],

  // Contexte de la conversation
  booking_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
  listing_id:  { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', default: null },
  listing_title: String,  // EXTENDED REFERENCE : affiché dans l'entête conv.

  // ── BUCKET PATTERN ───────────────────────────────────────────────────────
  // Cours p.22 : grouper plusieurs événements dans un seul document
  // max 50 messages/bucket → lecture paginée naturelle
  messages: {
    type: [MessageSchema],
    validate: {
      validator: arr => arr.length <= 50,
      message: 'Bucket plein (max 50 messages) - créer un nouveau bucket'
    }
  },

  // Numéro de bucket (1, 2, 3...) pour pagination
  bucket_number:  { type: Number, default: 1 },
  is_active_bucket: { type: Boolean, default: true }, // seul le dernier est actif

  // ── COMPUTED PATTERN ─────────────────────────────────────────────────────
  // Cours p.22 : évite COUNT() à 150/sec pour la liste des conversations
  message_count:   { type: Number, default: 0 },
  unread_count:    { type: Number, default: 0 },
  last_message:    String,    // texte tronqué du dernier message
  last_message_at: { type: Date, default: Date.now },

  created_at: { type: Date, default: Date.now }
});

// ── Index workload ──────────────────────────────────────────────────────────
conversationSchema.index({ participants: 1, last_message_at: -1 }); // liste convs
conversationSchema.index({ booking_id: 1 });
conversationSchema.index({ is_active_bucket: 1, participants: 1 }); // bucket actif

module.exports = mongoose.model('Conversation', conversationSchema);
