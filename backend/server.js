// backend/server.js
// ─────────────────────────────────────────────────────────
// Point d'entrée du backend Express
// ─────────────────────────────────────────────────────────
require('dotenv').config();           // charge .env en premier

const express    = require('express');
const cors       = require('cors');
const connectDB  = require('./config/db');  // notre fichier de connexion MongoDB

// ── Connexion MongoDB ──────────────────────────────────────
connectDB();   // ← appel unique, gère erreurs et process.exit

// ── App Express ────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json());

// ── Import des modèles ─────────────────────────────────────
// Les schémas Mongoose sont définis dans models/
// Mongoose les enregistre automatiquement lors du require
const Listing    = require('./models/Listing');
const User       = require('./models/User');
const Booking    = require('./models/Booking');
const Review     = require('./models/Review');
const Experience = require('./models/Experience');
const Conversation = require('./models/Conversation');

// ── Routes API ─────────────────────────────────────────────

// GET /api/listings — Recherche avec filtres
app.get('/api/listings', async (req, res) => {
  try {
    const { city, type, min_price, max_price, guests, page = 1, limit = 12 } = req.query;

    const filter = { status: 'active' };
    if (city)      filter['location.city'] = new RegExp(city, 'i');
    if (type)      filter.type = type;
    if (guests)    filter.max_guests = { $gte: parseInt(guests) };
    if (min_price || max_price) {
      filter['pricing.per_night'] = {};
      if (min_price) filter['pricing.per_night'].$gte = parseInt(min_price);
      if (max_price) filter['pricing.per_night'].$lte = parseInt(max_price);
    }

    const total    = await Listing.countDocuments(filter);
    const listings = await Listing.find(filter)
      .select('title type location photos pricing avg_rating reviews_count max_guests host bedrooms')
      .sort({ avg_rating: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ listings, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/listings/:id — Détail complet
app.get('/api/listings/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: 'Listing introuvable' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/experiences
app.get('/api/experiences', async (req, res) => {
  try {
    const { city, category } = req.query;
    const filter = { status: 'active' };
    if (city)     filter['location.city'] = new RegExp(city, 'i');
    if (category) filter.category = category;
    const experiences = await Experience.find(filter).sort({ avg_rating: -1 });
    res.json(experiences);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/cities
app.get('/api/cities', async (req, res) => {
  try {
    const cities = await Listing.distinct('location.city', { status: 'active' });
    res.json(cities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/stats
app.get('/api/stats', async (req, res) => {
  try {
    const [total, cities] = await Promise.all([
      Listing.countDocuments({ status: 'active' }),
      Listing.distinct('location.city', { status: 'active' })
    ]);
    res.json({ total_listings: total, total_cities: cities.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/bookings — Créer une réservation
app.post('/api/bookings', async (req, res) => {
  try {
    const booking = await Booking.create(req.body);
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/reviews — Ajouter un avis
app.post('/api/reviews', async (req, res) => {
  try {
    const review = await Review.create(req.body);
    // Le hook post('save') dans Review.js met à jour avg_rating automatiquement
    res.status(201).json(review);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Démarrage ──────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
