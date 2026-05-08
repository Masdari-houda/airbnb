import { useState, useEffect, useRef } from "react";
import {
  Search, MapPin, Star, Wifi, Car, Waves, Dumbbell,
  UtensilsCrossed, AirVent, Tv, WashingMachine, Flame,
  Coffee, Monitor, Home, Building2, Castle, Tent, BedDouble,
  Users, Bath, ChevronRight, X, Menu, LogIn, Globe,
  Calendar, Clock, Heart, Share2, Sparkles, ArrowRight,
  TreePalm, Music, Palette, Bike, Leaf
} from "lucide-react";

const API = "http://localhost:5000/api";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_LISTINGS = [
  {
    _id:"1", title:"Riad authentique au cœur de la Médina", type:"riad",
    avg_rating:4.9, reviews_count:48, max_guests:6, bedrooms:3, bathrooms:2,
    location:{ city:"Fès", address:"Médina" },
    photos:[{ url:"https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:850, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:true },
    amenities:["wifi","kitchen","ac","breakfast"],
    description:"Magnifique riad traditionnel marocain avec patio central, fontaine et zelliges. Idéal pour une immersion culturelle complète au cœur de la vieille ville.",
    top_reviews:[
      { reviewer_name:"Marie D.", rating:5, comment:"Magnifique riad, Hassan est un hôte exceptionnel!" },
      { reviewer_name:"Karim B.", rating:5, comment:"Parfait pour découvrir Fès, très authentique." }
    ]
  },
  {
    _id:"2", title:"Villa avec piscine — Vue sur l'Atlantique", type:"villa",
    avg_rating:4.8, reviews_count:23, max_guests:10, bedrooms:5, bathrooms:4,
    location:{ city:"Casablanca", address:"Route de Dar Bouazza" },
    photos:[{ url:"https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:3500, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:true },
    amenities:["wifi","pool","parking","gym","bbq","breakfast"],
    description:"Superbe villa moderne avec piscine à débordement et vue panoramique sur l'océan Atlantique.",
    top_reviews:[{ reviewer_name:"Sophia L.", rating:5, comment:"Vue incroyable, villa parfaitement équipée!" }]
  },
  {
    _id:"3", title:"Appartement design — Hivernage", type:"apartment",
    avg_rating:4.7, reviews_count:61, max_guests:4, bedrooms:2, bathrooms:1,
    location:{ city:"Marrakech", address:"Avenue Mohammed VI" },
    photos:[{ url:"https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:650, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:false },
    amenities:["wifi","kitchen","ac","tv","workspace"],
    description:"Appartement moderne et élégant dans le quartier huppé de l'Hivernage. Proche restaurants et boutiques.",
    top_reviews:[{ reviewer_name:"Jean P.", rating:5, comment:"Emplacement idéal, appartement très propre!" }]
  },
  {
    _id:"4", title:"Studio cosy — Médina de Rabat", type:"studio",
    avg_rating:4.6, reviews_count:34, max_guests:2, bedrooms:1, bathrooms:1,
    location:{ city:"Rabat", address:"Rue des Consuls" },
    photos:[{ url:"https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:320, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:false },
    amenities:["wifi","kitchen","ac"],
    description:"Charmant studio traditionnel rénové dans la médina, à deux pas de la Kasbah des Oudayas.",
    top_reviews:[]
  },
  {
    _id:"5", title:"Maison d'hôtes — Essaouira", type:"guesthouse",
    avg_rating:4.95, reviews_count:19, max_guests:8, bedrooms:4, bathrooms:3,
    location:{ city:"Essaouira", address:"Rue du Méchouar" },
    photos:[{ url:"https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:1200, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:true },
    amenities:["wifi","kitchen","tv","breakfast","bbq"],
    description:"Superbe maison d'hôtes dans la ville bleue, à 5 minutes de la plage. Vue sur les remparts.",
    top_reviews:[{ reviewer_name:"Laura M.", rating:5, comment:"Coup de coeur absolu pour cette maison!" }]
  },
  {
    _id:"6", title:"Appartement vue mer — Agadir", type:"apartment",
    avg_rating:4.5, reviews_count:42, max_guests:4, bedrooms:2, bathrooms:1,
    location:{ city:"Agadir", address:"Boulevard du 20 Août" },
    photos:[{ url:"https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=700&auto=format&fit=crop", is_cover:true }],
    pricing:{ per_night:780, currency:"MAD" },
    host:{ name:"Hassan Alami", avatar:"https://i.pravatar.cc/40?img=11", is_superhost:false },
    amenities:["wifi","pool","parking","kitchen","ac"],
    description:"Appartement lumineux avec balcon vue sur mer à Agadir. Accès direct à la plage.",
    top_reviews:[]
  }
];

const MOCK_EXPERIENCES = [
  {
    _id:"e1", title:"Cours de cuisine marocaine", category:"gastronomie",
    duration_hours:3, max_guests:8, price_per_person:350, currency:"MAD",
    avg_rating:4.95, reviews_count:67,
    location:{ city:"Fès" },
    photos:[{ url:"https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=600&auto=format&fit=crop" }],
    host:{ name:"Hassan Alami" },
    description:"Apprenez à préparer un tajine, des pastillas et des cornes de gazelle avec une famille marocaine.",
    includes:["Tablier","Ingrédients","Recettes","Dégustation"]
  },
  {
    _id:"e2", title:"Visite guidée de la Médina", category:"culture",
    duration_hours:4, max_guests:12, price_per_person:200, currency:"MAD",
    avg_rating:4.8, reviews_count:43,
    location:{ city:"Fès" },
    photos:[{ url:"https://images.unsplash.com/photo-1548013146-72479768bada?w=600&auto=format&fit=crop" }],
    host:{ name:"Hassan Alami" },
    description:"Explorez les ruelles authentiques de la plus vieille médina du monde avec un guide local.",
    includes:["Guide certifié","Thé à la menthe"]
  },
  {
    _id:"e3", title:"Surf à Taghazout", category:"sport",
    duration_hours:3, max_guests:6, price_per_person:450, currency:"MAD",
    avg_rating:4.9, reviews_count:28,
    location:{ city:"Agadir" },
    photos:[{ url:"https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=600&auto=format&fit=crop" }],
    host:{ name:"Youssef S." },
    description:"Initiation au surf sur les meilleures vagues du Maroc. Tous niveaux acceptés.",
    includes:["Planche","Combinaison","Cours","Vidéo souvenir"]
  }
];

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const AMENITY_CONFIG = {
  wifi:      { icon: Wifi,             label: "Wifi" },
  parking:   { icon: Car,              label: "Parking" },
  pool:      { icon: Waves,            label: "Piscine" },
  gym:       { icon: Dumbbell,         label: "Salle de sport" },
  kitchen:   { icon: UtensilsCrossed,  label: "Cuisine" },
  ac:        { icon: AirVent,          label: "Climatisation" },
  tv:        { icon: Tv,               label: "Télévision" },
  washer:    { icon: WashingMachine,   label: "Lave-linge" },
  bbq:       { icon: Flame,            label: "Barbecue" },
  breakfast: { icon: Coffee,           label: "Petit-déjeuner" },
  workspace: { icon: Monitor,          label: "Espace de travail" },
};

const TYPE_CONFIG = {
  apartment:  { icon: Building2, label: "Appartement" },
  house:      { icon: Home,      label: "Maison" },
  villa:      { icon: Castle,    label: "Villa" },
  riad:       { icon: Sparkles,  label: "Riad" },
  studio:     { icon: BedDouble, label: "Studio" },
  room:       { icon: BedDouble, label: "Chambre" },
  guesthouse: { icon: Home,      label: "Maison d'hôtes" },
};

const CATEGORY_CONFIG = {
  gastronomie: { icon: UtensilsCrossed, label: "Gastronomie" },
  culture:     { icon: Globe,           label: "Culture" },
  sport:       { icon: Bike,            label: "Sport" },
  nature:      { icon: Leaf,            label: "Nature" },
  art:         { icon: Palette,         label: "Art" },
  musique:     { icon: Music,           label: "Musique" },
};

const CITIES = ["Marrakech","Fès","Essaouira","Rabat","Casablanca","Agadir"];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function StarRow({ rating, size = 12 }) {
  return (
    <span style={{ display:"inline-flex", gap:1 }}>
      {[1,2,3,4,5].map(i => (
        <Star key={i} size={size} fill={i <= Math.round(rating) ? "#FF385C" : "none"}
          color={i <= Math.round(rating) ? "#FF385C" : "#ccc"} />
      ))}
    </span>
  );
}

function AmenityIcon({ name, size = 16 }) {
  const cfg = AMENITY_CONFIG[name];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return <Icon size={size} strokeWidth={1.5} />;
}

function TypeIcon({ type, size = 14 }) {
  const cfg = TYPE_CONFIG[type];
  if (!cfg) return <Home size={size} strokeWidth={1.5} />;
  const Icon = cfg.icon;
  return <Icon size={size} strokeWidth={1.5} />;
}

// ─── LISTING CARD ─────────────────────────────────────────────────────────────
function ListingCard({ listing, onClick, animDelay = 0 }) {
  const [hovered, setHovered] = useState(false);
  const cover = listing.photos?.[0]?.url;
  const typeLabel = TYPE_CONFIG[listing.type]?.label || listing.type;

  return (
    <div
      onClick={() => onClick(listing)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        cursor: "pointer", borderRadius: 16, overflow: "hidden",
        background: "#fff", border: "1px solid #f0ede8",
        transform: hovered ? "translateY(-5px)" : "translateY(0)",
        boxShadow: hovered ? "0 20px 40px rgba(0,0,0,0.11)" : "0 2px 8px rgba(0,0,0,0.05)",
        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        animation: `fadeIn 0.4s ease ${animDelay}s both`,
      }}
    >
      {/* Image */}
      <div style={{ position:"relative", paddingTop:"65%", background:"#f5f1eb", overflow:"hidden" }}>
        {cover && (
          <img src={cover} alt={listing.title}
            style={{
              position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover",
              transform: hovered ? "scale(1.06)" : "scale(1)",
              transition: "transform 0.5s ease",
            }}
          />
        )}
        {/* Type badge */}
        <div style={{
          position:"absolute", top:12, left:12,
          display:"flex", alignItems:"center", gap:5,
          background:"rgba(255,255,255,0.95)", backdropFilter:"blur(8px)",
          borderRadius:20, padding:"4px 10px",
        }}>
          <TypeIcon type={listing.type} size={12} />
          <span style={{ fontSize:11, fontWeight:600, color:"#333" }}>{typeLabel}</span>
        </div>
        {/* Superhost badge */}
        {listing.host?.is_superhost && (
          <div style={{
            position:"absolute", top:12, right:12,
            display:"flex", alignItems:"center", gap:4,
            background:"linear-gradient(135deg,#FF385C,#ff6584)",
            borderRadius:20, padding:"4px 10px",
          }}>
            <Star size={10} fill="#fff" color="#fff" />
            <span style={{ fontSize:11, fontWeight:700, color:"#fff" }}>Superhost</span>
          </div>
        )}
      </div>

      {/* Body */}
      <div style={{ padding:"14px 16px 16px" }}>
        <h3 style={{
          margin:"0 0 4px", fontSize:14, fontWeight:700, color:"#1a1a1a",
          fontFamily:"'Playfair Display', Georgia, serif", lineHeight:1.3,
          overflow:"hidden", display:"-webkit-box",
          WebkitLineClamp:2, WebkitBoxOrient:"vertical",
        }}>
          {listing.title}
        </h3>

        <div style={{ display:"flex", alignItems:"center", gap:4, marginBottom:8 }}>
          <MapPin size={11} color="#aaa" strokeWidth={1.5} />
          <span style={{ fontSize:12, color:"#888" }}>{listing.location.city}</span>
        </div>

        {/* Rating */}
        <div style={{ display:"flex", alignItems:"center", gap:5, marginBottom:10 }}>
          <StarRow rating={listing.avg_rating} size={11} />
          <span style={{ fontSize:12, fontWeight:700, color:"#1a1a1a" }}>{listing.avg_rating}</span>
          <span style={{ fontSize:11, color:"#bbb" }}>({listing.reviews_count})</span>
        </div>

        {/* Amenities icons */}
        <div style={{ display:"flex", gap:8, marginBottom:12, color:"#888" }}>
          {listing.amenities?.slice(0,5).map(a => (
            <AmenityIcon key={a} name={a} size={14} />
          ))}
          {listing.amenities?.length > 5 && (
            <span style={{ fontSize:10, color:"#bbb", alignSelf:"center" }}>+{listing.amenities.length-5}</span>
          )}
        </div>

        {/* Footer */}
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <span style={{ fontSize:18, fontWeight:800, color:"#FF385C", fontFamily:"'Playfair Display', Georgia, serif" }}>
              {listing.pricing.per_night.toLocaleString()}
            </span>
            <span style={{ fontSize:12, color:"#888" }}> MAD / nuit</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:10, color:"#999" }}>
            <span style={{ display:"flex", alignItems:"center", gap:3, fontSize:11 }}>
              <Users size={11} strokeWidth={1.5} /> {listing.max_guests}
            </span>
            <span style={{ display:"flex", alignItems:"center", gap:3, fontSize:11 }}>
              <BedDouble size={11} strokeWidth={1.5} /> {listing.bedrooms}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── LISTING MODAL ────────────────────────────────────────────────────────────
function ListingModal({ listing, onClose }) {
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", backdropFilter:"blur(4px)",
      zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:"#fff", borderRadius:24, width:"100%", maxWidth:740,
        maxHeight:"90vh", overflow:"auto",
        animation:"slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1)",
      }}>
        {/* Hero */}
        <div style={{ position:"relative", height:270, overflow:"hidden", borderRadius:"24px 24px 0 0" }}>
          <img src={listing.photos?.[0]?.url} alt={listing.title}
            style={{ width:"100%", height:"100%", objectFit:"cover" }} />
          <div style={{
            position:"absolute", inset:0,
            background:"linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 50%)"
          }} />
          <button onClick={onClose} style={{
            position:"absolute", top:14, right:14,
            background:"rgba(255,255,255,0.95)", border:"none",
            borderRadius:"50%", width:34, height:34, cursor:"pointer",
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <X size={16} />
          </button>
          {listing.host?.is_superhost && (
            <div style={{
              position:"absolute", bottom:14, left:14,
              display:"flex", alignItems:"center", gap:5,
              background:"linear-gradient(135deg,#FF385C,#ff6584)",
              borderRadius:18, padding:"4px 12px",
            }}>
              <Star size={10} fill="#fff" color="#fff" />
              <span style={{ fontSize:11, fontWeight:700, color:"#fff" }}>Superhost</span>
            </div>
          )}
        </div>

        <div style={{ padding:"22px 26px" }}>
          {/* Title + price */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12, marginBottom:8 }}>
            <h2 style={{
              margin:0, fontSize:21, fontWeight:800, color:"#1a1a1a",
              fontFamily:"'Playfair Display', Georgia, serif", lineHeight:1.2, flex:1
            }}>
              {listing.title}
            </h2>
            <div style={{ textAlign:"right", flexShrink:0 }}>
              <div style={{ fontSize:22, fontWeight:800, color:"#FF385C", fontFamily:"'Playfair Display', Georgia, serif" }}>
                {listing.pricing.per_night.toLocaleString()} MAD
              </div>
              <div style={{ fontSize:11, color:"#aaa" }}>/ nuit</div>
            </div>
          </div>

          {/* Meta */}
          <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16, flexWrap:"wrap" }}>
            <span style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#777" }}>
              <MapPin size={12} strokeWidth={1.5} /> {listing.location.city}
            </span>
            <span style={{
              display:"flex", alignItems:"center", gap:5,
              background:"#f5f1eb", borderRadius:12, padding:"2px 10px", fontSize:11, color:"#666"
            }}>
              <TypeIcon type={listing.type} size={11} />
              {TYPE_CONFIG[listing.type]?.label || listing.type}
            </span>
            <span style={{ display:"flex", alignItems:"center", gap:5, fontSize:12 }}>
              <StarRow rating={listing.avg_rating} size={11} />
              <strong>{listing.avg_rating}</strong>
              <span style={{ color:"#bbb" }}>({listing.reviews_count} avis)</span>
            </span>
            <span style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#777" }}>
              <Users size={12} strokeWidth={1.5} /> {listing.max_guests} voyageurs
            </span>
            <span style={{ display:"flex", alignItems:"center", gap:4, fontSize:12, color:"#777" }}>
              <BedDouble size={12} strokeWidth={1.5} /> {listing.bedrooms} chambres
            </span>
          </div>

          {/* Tabs */}
          <div style={{ display:"flex", gap:2, borderBottom:"1.5px solid #f0ede8", marginBottom:18 }}>
            {[["overview","Aperçu"],["amenities","Équipements"],["reviews","Avis"]].map(([k,l]) => (
              <button key={k} onClick={() => setTab(k)} style={{
                background:"none", border:"none", padding:"8px 16px", cursor:"pointer",
                fontSize:13, fontWeight:600, fontFamily:"'DM Sans', sans-serif",
                color: tab===k ? "#FF385C" : "#888",
                borderBottom: tab===k ? "2px solid #FF385C" : "2px solid transparent",
                marginBottom:-2, transition:"all 0.18s",
              }}>{l}</button>
            ))}
          </div>

          {/* Tab content */}
          {tab === "overview" && (
            <div>
              <p style={{ margin:"0 0 18px", fontSize:14, lineHeight:1.75, color:"#555" }}>
                {listing.description}
              </p>
              {/* Host */}
              <div style={{
                display:"flex", alignItems:"center", gap:12,
                padding:14, background:"#faf8f5", borderRadius:12,
              }}>
                <img src={listing.host?.avatar} alt={listing.host?.name}
                  style={{ width:42, height:42, borderRadius:"50%", objectFit:"cover" }} />
                <div>
                  <div style={{ fontWeight:700, fontSize:14, color:"#1a1a1a" }}>
                    Hôte : {listing.host?.name}
                  </div>
                  <div style={{ fontSize:12, color:"#888", display:"flex", alignItems:"center", gap:4, marginTop:2 }}>
                    <Clock size={11} strokeWidth={1.5} /> Répond rapidement
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "amenities" && (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))", gap:10 }}>
              {listing.amenities?.map(a => {
                const cfg = AMENITY_CONFIG[a];
                if (!cfg) return null;
                const Icon = cfg.icon;
                return (
                  <div key={a} style={{
                    display:"flex", alignItems:"center", gap:10,
                    padding:"10px 14px", background:"#faf8f5", borderRadius:10,
                    fontSize:13, color:"#444",
                  }}>
                    <Icon size={16} strokeWidth={1.5} color="#FF385C" />
                    {cfg.label}
                  </div>
                );
              })}
              {(!listing.amenities || listing.amenities.length === 0) && (
                <p style={{ color:"#bbb", fontSize:13 }}>Aucun équipement renseigné.</p>
              )}
            </div>
          )}

          {tab === "reviews" && (
            <div>
              {listing.top_reviews?.length > 0 ? listing.top_reviews.map((r,i) => (
                <div key={i} style={{
                  padding:"14px 0",
                  borderBottom: i < listing.top_reviews.length-1 ? "1px solid #f0ede8" : "none"
                }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                    <div style={{
                      width:32, height:32, borderRadius:"50%",
                      background:"linear-gradient(135deg,#FF385C,#ff9f1c)",
                      display:"flex", alignItems:"center", justifyContent:"center",
                      color:"#fff", fontWeight:700, fontSize:12
                    }}>{r.reviewer_name?.[0]}</div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:13, color:"#1a1a1a" }}>{r.reviewer_name}</div>
                      <StarRow rating={r.rating} size={10} />
                    </div>
                  </div>
                  <p style={{ margin:0, fontSize:13, color:"#666", lineHeight:1.65, fontStyle:"italic" }}>
                    "{r.comment}"
                  </p>
                </div>
              )) : (
                <div style={{ textAlign:"center", padding:"32px 0", color:"#bbb" }}>
                  <Star size={28} strokeWidth={1} style={{ marginBottom:8 }} />
                  <p style={{ fontSize:13 }}>Soyez le premier à laisser un avis !</p>
                </div>
              )}
            </div>
          )}

          {/* CTA */}
          <button style={{
            marginTop:22, width:"100%", padding:"15px",
            background:"linear-gradient(135deg,#FF385C,#ff6584)",
            border:"none", borderRadius:14, color:"#fff",
            fontSize:15, fontWeight:700, cursor:"pointer",
            fontFamily:"'DM Sans', sans-serif",
            display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            boxShadow:"0 8px 24px rgba(255,56,92,0.32)",
            transition:"all 0.2s",
          }}
            onMouseEnter={e => e.currentTarget.style.transform = "scale(1.02)"}
            onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}
          >
            <Calendar size={16} />
            Réserver maintenant
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── EXPERIENCE CARD ──────────────────────────────────────────────────────────
function ExperienceCard({ exp }) {
  const [hov, setHov] = useState(false);
  const catCfg = CATEGORY_CONFIG[exp.category];
  const CatIcon = catCfg?.icon || Globe;

  return (
    <div onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{
      borderRadius:14, overflow:"hidden", background:"#fff",
      border:"1px solid #f0ede8", cursor:"pointer",
      transform: hov ? "translateY(-4px)" : "translateY(0)",
      boxShadow: hov ? "0 14px 30px rgba(0,0,0,0.09)" : "0 2px 6px rgba(0,0,0,0.04)",
      transition:"all 0.3s ease",
    }}>
      <div style={{ position:"relative", paddingTop:"58%", overflow:"hidden" }}>
        <img src={exp.photos?.[0]?.url} alt={exp.title}
          style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover",
            transform: hov ? "scale(1.05)" : "scale(1)", transition:"0.5s" }} />
        <div style={{
          position:"absolute", top:10, left:10,
          display:"flex", alignItems:"center", gap:5,
          background:"rgba(255,255,255,0.92)", backdropFilter:"blur(6px)",
          borderRadius:14, padding:"3px 10px",
        }}>
          <CatIcon size={12} strokeWidth={1.5} />
          <span style={{ fontSize:11, fontWeight:600, color:"#333" }}>{catCfg?.label || exp.category}</span>
        </div>
      </div>
      <div style={{ padding:"13px 15px" }}>
        <h4 style={{ margin:"0 0 5px", fontSize:14, fontWeight:700, lineHeight:1.3,
          fontFamily:"'Playfair Display', Georgia, serif", color:"#1a1a1a" }}>
          {exp.title}
        </h4>
        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8, fontSize:12, color:"#888" }}>
          <span style={{ display:"flex", alignItems:"center", gap:3 }}>
            <MapPin size={11} strokeWidth={1.5} /> {exp.location?.city}
          </span>
          <span style={{ display:"flex", alignItems:"center", gap:3 }}>
            <Clock size={11} strokeWidth={1.5} /> {exp.duration_hours}h
          </span>
          <span style={{ display:"flex", alignItems:"center", gap:3 }}>
            <Users size={11} strokeWidth={1.5} /> max {exp.max_guests}
          </span>
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:4 }}>
            <StarRow rating={exp.avg_rating} size={10} />
            <span style={{ fontSize:11, fontWeight:700 }}>{exp.avg_rating}</span>
          </div>
          <div>
            <span style={{ fontSize:16, fontWeight:800, color:"#FF385C",
              fontFamily:"'Playfair Display', Georgia, serif" }}>
              {exp.price_per_person}
            </span>
            <span style={{ fontSize:11, color:"#aaa" }}> MAD / pers.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar({ page, setPage, isScrolled }) {
  return (
    <nav style={{
      position:"fixed", top:0, left:0, right:0, zIndex:100,
      padding:"0 40px", height:68,
      display:"flex", alignItems:"center", justifyContent:"space-between",
      background: isScrolled ? "rgba(255,250,245,0.97)" : "transparent",
      backdropFilter: isScrolled ? "blur(12px)" : "none",
      borderBottom: isScrolled ? "1px solid rgba(240,237,232,0.9)" : "none",
      transition:"all 0.3s ease",
    }}>
      <div onClick={() => setPage("home")} style={{ cursor:"pointer", display:"flex", alignItems:"center", gap:10 }}>
        <div style={{
          width:34, height:34, borderRadius:10,
          background:"linear-gradient(135deg,#FF385C,#ff9f1c)",
          display:"flex", alignItems:"center", justifyContent:"center",
        }}>
          <Home size={17} color="#fff" strokeWidth={2} />
        </div>
        <span style={{
          fontFamily:"'Playfair Display', Georgia, serif", fontSize:20, fontWeight:800,
          color: isScrolled ? "#1a1a1a" : "#fff",
          textShadow: isScrolled ? "none" : "0 2px 8px rgba(0,0,0,0.3)",
        }}>RiadStay</span>
      </div>

      <div style={{ display:"flex", gap:2 }}>
        {[
          ["home",        <Home size={14} />,     "Accueil"],
          ["listings",    <Search size={14} />,   "Logements"],
          ["experiences", <Sparkles size={14} />, "Expériences"],
        ].map(([p, icon, label]) => (
          <button key={p} onClick={() => setPage(p)} style={{
            background: page===p ? "rgba(255,56,92,0.10)" : "none",
            border:"none", padding:"8px 16px", borderRadius:20, cursor:"pointer",
            fontSize:13, fontWeight:600,
            color: page===p ? "#FF385C" : (isScrolled ? "#555" : "rgba(255,255,255,0.85)"),
            transition:"all 0.2s", fontFamily:"'DM Sans', sans-serif",
            display:"flex", alignItems:"center", gap:6,
          }}>
            {icon} {label}
          </button>
        ))}
      </div>

      <button style={{
        display:"flex", alignItems:"center", gap:7,
        background:"linear-gradient(135deg,#FF385C,#ff6584)",
        border:"none", padding:"9px 20px", borderRadius:22, cursor:"pointer",
        fontSize:13, fontWeight:700, color:"#fff", fontFamily:"'DM Sans', sans-serif",
        boxShadow:"0 4px 14px rgba(255,56,92,0.32)",
      }}>
        <LogIn size={14} /> Se connecter
      </button>
    </nav>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage]               = useState("home");
  const [listings]                    = useState(MOCK_LISTINGS);
  const [experiences]                 = useState(MOCK_EXPERIENCES);
  const [selected, setSelected]       = useState(null);
  const [filters, setFilters]         = useState({ city:"", type:"", guests:"" });
  const [searchVal, setSearchVal]     = useState("");
  const [isScrolled, setIsScrolled]   = useState(false);
  const [heroCity, setHeroCity]       = useState(0);

  useEffect(() => {
    const t = setInterval(() => setHeroCity(c => (c+1) % CITIES.length), 3000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fn = () => setIsScrolled(window.scrollY > 60);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const filtered = listings.filter(l =>
    (!filters.city  || l.location.city.toLowerCase().includes(filters.city.toLowerCase())) &&
    (!filters.type  || l.type === filters.type) &&
    (!filters.guests || l.max_guests >= parseInt(filters.guests))
  );

  const doSearch = () => { setFilters(f => ({...f, city:searchVal})); setPage("listings"); };

  return (
    <div style={{ minHeight:"100vh", background:"#fdfaf7", fontFamily:"'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing:border-box; }
        body { margin:0; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-thumb { background:#e0dbd5; border-radius:3px; }
        @keyframes fadeIn {
          from { opacity:0; transform:translateY(18px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes slideUp {
          from { opacity:0; transform:translateY(36px) scale(0.97); }
          to   { opacity:1; transform:translateY(0)  scale(1); }
        }
        @keyframes cityFade {
          0%   { opacity:0; transform:translateY(12px); }
          15%  { opacity:1; transform:translateY(0); }
          85%  { opacity:1; transform:translateY(0); }
          100% { opacity:0; transform:translateY(-12px); }
        }
      `}</style>

      <Navbar page={page} setPage={setPage} isScrolled={isScrolled} />

      {/* ════════ HOME ════════ */}
      {page === "home" && (
        <div>
          {/* Hero */}
          <div style={{ height:"100vh", position:"relative", overflow:"hidden",
            display:"flex", alignItems:"center", justifyContent:"center" }}>
            <img src="https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=1600&auto=format&fit=crop"
              alt="Maroc" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover" }} />
            <div style={{ position:"absolute", inset:0,
              background:"linear-gradient(180deg,rgba(10,8,5,.28) 0%,rgba(10,8,5,.58) 60%,rgba(10,8,5,.78) 100%)" }} />

            <div style={{ position:"relative", textAlign:"center", padding:"0 24px", animation:"fadeIn 0.8s ease" }}>
              <p style={{ color:"rgba(255,215,130,.9)", fontSize:12, fontWeight:600,
                letterSpacing:"0.14em", textTransform:"uppercase", marginBottom:12 }}>
                Voyages authentiques au Maroc
              </p>
              <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif",
                fontSize:"clamp(44px,7vw,84px)", fontWeight:800, color:"#fff",
                margin:"0 0 14px", lineHeight:1.1, textShadow:"0 4px 24px rgba(0,0,0,.4)" }}>
                Vivez le Maroc
              </h1>
              {/* Animated city */}
              <div style={{ height:50, overflow:"hidden", marginBottom:32 }}>
                <p key={heroCity} style={{
                  fontFamily:"'Playfair Display',Georgia,serif",
                  fontSize:"clamp(26px,4vw,42px)", fontWeight:400,
                  color:"rgba(255,215,130,.92)", margin:0,
                  animation:"cityFade 3s ease forwards",
                }}>à {CITIES[heroCity]}</p>
              </div>

              {/* Search bar */}
              <div style={{
                display:"flex", alignItems:"center", gap:0,
                background:"rgba(255,250,245,.97)", backdropFilter:"blur(12px)",
                borderRadius:50, padding:"6px 6px 6px 20px",
                boxShadow:"0 20px 60px rgba(0,0,0,.28)",
                maxWidth:520, margin:"0 auto",
              }}>
                <Search size={16} color="#aaa" />
                <input value={searchVal} onChange={e => setSearchVal(e.target.value)}
                  onKeyDown={e => e.key==="Enter" && doSearch()}
                  placeholder="Où voulez-vous aller ?"
                  style={{ flex:1, border:"none", background:"transparent", padding:"10px 14px",
                    fontSize:14, fontFamily:"'DM Sans',sans-serif", outline:"none", color:"#1a1a1a" }} />
                <button onClick={doSearch} style={{
                  background:"linear-gradient(135deg,#FF385C,#ff6584)",
                  border:"none", borderRadius:40, padding:"11px 24px",
                  color:"#fff", fontSize:14, fontWeight:700, cursor:"pointer",
                  fontFamily:"'DM Sans',sans-serif",
                  display:"flex", alignItems:"center", gap:7,
                  boxShadow:"0 4px 16px rgba(255,56,92,.38)",
                }}>
                  <Search size={14} /> Rechercher
                </button>
              </div>

              {/* Stats */}
              <div style={{ display:"flex", gap:36, justifyContent:"center", marginTop:38 }}>
                {[["2M+","Logements"],["6","Villes"],["4.9","Note moyenne"]].map(([n,l]) => (
                  <div key={l} style={{ textAlign:"center" }}>
                    <div style={{ fontSize:24, fontWeight:800, color:"#fff",
                      fontFamily:"'Playfair Display',Georgia,serif" }}>{n}</div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,.65)", marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Destinations */}
          <div style={{ padding:"60px 40px 0", maxWidth:1180, margin:"0 auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:28 }}>
              <div>
                <p style={{ margin:"0 0 4px", fontSize:11, fontWeight:600, letterSpacing:"0.12em",
                  textTransform:"uppercase", color:"#FF385C" }}>Explorer</p>
                <h2 style={{ margin:0, fontSize:"clamp(22px,3vw,34px)", fontWeight:800, color:"#1a1a1a",
                  fontFamily:"'Playfair Display',Georgia,serif" }}>Destinations populaires</h2>
              </div>
              <button onClick={() => setPage("listings")} style={{
                display:"flex", alignItems:"center", gap:6,
                background:"none", border:"1px solid #1a1a1a",
                borderRadius:22, padding:"8px 18px", cursor:"pointer",
                fontSize:12, fontWeight:600, color:"#1a1a1a",
              }}>
                Tout voir <ChevronRight size={14} />
              </button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
              {CITIES.map((city, i) => {
                const cover = listings.find(l => l.location.city === city)?.photos?.[0]?.url;
                const count = listings.filter(l => l.location.city === city).length;
                return (
                  <div key={city}
                    onClick={() => { setFilters(f=>({...f,city})); setPage("listings"); }}
                    style={{
                      borderRadius:14, overflow:"hidden", cursor:"pointer", position:"relative",
                      paddingTop: i===0 ? "46%" : "62%",
                      gridColumn: i===0 ? "span 2" : "auto",
                      background:"#e8e3dc",
                    }}>
                    {cover && (
                      <img src={cover} alt={city}
                        style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"cover",
                          transition:"transform 0.5s" }}
                        onMouseOver={e => e.target.style.transform="scale(1.05)"}
                        onMouseOut={e => e.target.style.transform="scale(1)"} />
                    )}
                    <div style={{ position:"absolute", inset:0,
                      background:"linear-gradient(to top,rgba(0,0,0,.6),transparent)" }} />
                    <div style={{ position:"absolute", bottom:14, left:14 }}>
                      <div style={{ fontFamily:"'Playfair Display',Georgia,serif",
                        fontSize: i===0?22:17, fontWeight:800, color:"#fff",
                        textShadow:"0 2px 8px rgba(0,0,0,.4)" }}>{city}</div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,.75)",
                        display:"flex", alignItems:"center", gap:3, marginTop:2 }}>
                        <Home size={10} color="rgba(255,255,255,.75)" /> {count} logements
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Featured listings */}
          <div style={{ padding:"56px 40px", maxWidth:1180, margin:"0 auto" }}>
            <div style={{ marginBottom:28 }}>
              <p style={{ margin:"0 0 4px", fontSize:11, fontWeight:600, letterSpacing:"0.12em",
                textTransform:"uppercase", color:"#FF385C" }}>Coups de cœur</p>
              <h2 style={{ margin:0, fontSize:"clamp(22px,3vw,34px)", fontWeight:800, color:"#1a1a1a",
                fontFamily:"'Playfair Display',Georgia,serif" }}>Logements exceptionnels</h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(268px,1fr))", gap:22 }}>
              {listings.slice(0,4).map((l,i) => (
                <ListingCard key={l._id} listing={l} onClick={setSelected} animDelay={i*0.07} />
              ))}
            </div>
          </div>

          {/* Experiences teaser */}
          <div style={{ padding:"0 40px 60px", maxWidth:1180, margin:"0 auto" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", marginBottom:28 }}>
              <div>
                <p style={{ margin:"0 0 4px", fontSize:11, fontWeight:600, letterSpacing:"0.12em",
                  textTransform:"uppercase", color:"#FF385C" }}>Expériences</p>
                <h2 style={{ margin:0, fontSize:"clamp(22px,3vw,34px)", fontWeight:800, color:"#1a1a1a",
                  fontFamily:"'Playfair Display',Georgia,serif" }}>Vivez l'authentique</h2>
              </div>
              <button onClick={() => setPage("experiences")} style={{
                display:"flex", alignItems:"center", gap:6,
                background:"none", border:"1px solid #1a1a1a",
                borderRadius:22, padding:"8px 18px", cursor:"pointer",
                fontSize:12, fontWeight:600, color:"#1a1a1a",
              }}>
                Tout voir <ChevronRight size={14} />
              </button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))", gap:18 }}>
              {experiences.map(e => <ExperienceCard key={e._id} exp={e} />)}
            </div>
          </div>

          {/* Footer */}
          <footer style={{
            background:"#1a1a1a", color:"#fff", padding:"32px 40px",
            display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:14,
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:9 }}>
              <div style={{ width:30, height:30, borderRadius:8,
                background:"linear-gradient(135deg,#FF385C,#ff9f1c)",
                display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Home size={15} color="#fff" strokeWidth={2} />
              </div>
              <span style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:17, fontWeight:800 }}>RiadStay</span>
            </div>
            <p style={{ margin:0, fontSize:11, color:"#666" }}>
              © 2025 RiadStay — MongoDB NoSQL · EMI S4
            </p>
            <div style={{ display:"flex", gap:18 }}>
              {["À propos","CGU","Aide"].map(l => (
                <span key={l} style={{ fontSize:11, color:"#555", cursor:"pointer" }}>{l}</span>
              ))}
            </div>
          </footer>
        </div>
      )}

      {/* ════════ LISTINGS ════════ */}
      {page === "listings" && (
        <div style={{ paddingTop:88 }}>
          {/* Filter bar */}
          <div style={{
            position:"sticky", top:68, zIndex:50,
            background:"rgba(253,250,247,0.97)", backdropFilter:"blur(12px)",
            borderBottom:"1px solid #f0ede8", padding:"12px 40px",
          }}>
            <div style={{ display:"flex", gap:10, alignItems:"center", flexWrap:"wrap",
              maxWidth:1180, margin:"0 auto" }}>
              {/* City search */}
              <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px",
                border:"1.5px solid #e8e3dc", borderRadius:22, background:"#fff", minWidth:150 }}>
                <Search size={13} color="#aaa" />
                <input value={filters.city} onChange={e => setFilters(f=>({...f,city:e.target.value}))}
                  placeholder="Ville..."
                  style={{ border:"none", background:"transparent", fontSize:13,
                    fontFamily:"'DM Sans',sans-serif", outline:"none", width:100 }} />
              </div>
              {/* Type select */}
              <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px",
                border:"1.5px solid #e8e3dc", borderRadius:22, background:"#fff" }}>
                <Building2 size={13} color="#aaa" />
                <select value={filters.type} onChange={e => setFilters(f=>({...f,type:e.target.value}))}
                  style={{ border:"none", background:"transparent", fontSize:13,
                    fontFamily:"'DM Sans',sans-serif", outline:"none", color: filters.type?"#1a1a1a":"#888" }}>
                  <option value="">Tous les types</option>
                  {Object.entries(TYPE_CONFIG).map(([v,c]) => <option key={v} value={v}>{c.label}</option>)}
                </select>
              </div>
              {/* Guests select */}
              <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 16px",
                border:"1.5px solid #e8e3dc", borderRadius:22, background:"#fff" }}>
                <Users size={13} color="#aaa" />
                <select value={filters.guests} onChange={e => setFilters(f=>({...f,guests:e.target.value}))}
                  style={{ border:"none", background:"transparent", fontSize:13,
                    fontFamily:"'DM Sans',sans-serif", outline:"none" }}>
                  <option value="">Voyageurs</option>
                  {[1,2,4,6,8,10].map(n => <option key={n} value={n}>{n}+ personnes</option>)}
                </select>
              </div>
              {/* Reset */}
              {(filters.city || filters.type || filters.guests) && (
                <button onClick={() => setFilters({city:"",type:"",guests:""})} style={{
                  display:"flex", alignItems:"center", gap:6,
                  background:"#fff3f5", border:"1.5px solid #ffccd4",
                  borderRadius:22, padding:"8px 14px", cursor:"pointer",
                  fontSize:12, color:"#FF385C", fontWeight:600,
                }}>
                  <X size={12} /> Réinitialiser
                </button>
              )}
              <span style={{ marginLeft:"auto", fontSize:13, color:"#888" }}>
                <strong style={{ color:"#1a1a1a" }}>{filtered.length}</strong> logements
              </span>
            </div>
          </div>

          <div style={{ maxWidth:1180, margin:"0 auto", padding:"30px 40px" }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign:"center", padding:"80px 20px" }}>
                <Search size={48} color="#ddd" strokeWidth={1} style={{ marginBottom:16 }} />
                <h3 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:22,
                  color:"#1a1a1a", marginBottom:8 }}>Aucun résultat</h3>
                <p style={{ color:"#aaa", fontSize:13 }}>Modifiez vos filtres pour voir plus de logements.</p>
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(268px,1fr))", gap:22 }}>
                {filtered.map((l,i) => (
                  <ListingCard key={l._id} listing={l} onClick={setSelected} animDelay={i*0.05} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════ EXPERIENCES ════════ */}
      {page === "experiences" && (
        <div style={{ paddingTop:100, maxWidth:1180, margin:"0 auto", padding:"100px 40px 60px" }}>
          <div style={{ marginBottom:36 }}>
            <p style={{ margin:"0 0 6px", fontSize:11, fontWeight:600, letterSpacing:"0.12em",
              textTransform:"uppercase", color:"#FF385C" }}>Expériences uniques</p>
            <h1 style={{ margin:0, fontSize:"clamp(26px,4vw,46px)", fontWeight:800, color:"#1a1a1a",
              fontFamily:"'Playfair Display',Georgia,serif" }}>Vivez l'authenticité marocaine</h1>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))", gap:22 }}>
            {experiences.map((e,i) => (
              <div key={e._id} style={{ animation:`fadeIn 0.4s ease ${i*0.08}s both` }}>
                <ExperienceCard exp={e} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {selected && <ListingModal listing={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
