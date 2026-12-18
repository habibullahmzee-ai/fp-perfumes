/**
 * ============================================================
 * FRAGRANCE PROMISE (FP) — KARACHI IMPORTED STORE CONFIG
 * ============================================================
 * Yahan se aap brand name, WhatsApp number, prices, delivery fee,
 * aur France/Switzerland/Dubai imported catalog asani se edit kar sakte hain.
 */

const FP_STANDARD_VARIANTS = [
  { size: "05ml", price: 350, compareAt: null },
  { size: "10ml", price: 700, compareAt: null },
  { size: "25ml", price: 1750, compareAt: null },
  { size: "50ml", price: 3500, compareAt: null },
  { size: "100ml", price: 5000, compareAt: null }
];

window.STORE_CONFIG = {
  brandName: "FRAGRANCE PROMISE",
  brandShort: "FP",
  slogan: "We Don't Sell Perfume, We Promise Fragrance.",
  promiseBadge: "12 Ghanta Promise • 100% Imported Oils",
  whatsappNumber: "923333246535",
  siteUrl: "https://fp-perfumes.vercel.app",
  supportEmail: "adnanusha@gmail.com",
  facebookUrl: "https://www.facebook.com/fragrancepromiseofficial/",
  instagramUrl: "", // optional: paste your Instagram link here to show it in the footer
  cityOrigin: "Karachi, Pakistan",
  currencySymbol: "Rs.",
  freeDeliveryThreshold: 4000,
  standardDeliveryFee: 250,

  dispatchWindow: "Karachi Same/Next-Day • COD in Karachi",
  deliveryEta: "Same/Next-Day in Karachi & 2–4 working days across Pakistan",
  returnPolicyDays: 7,

  // ---- PAYMENT RULE ----
  // Karachi = Cash on Delivery. Every other city = advance payment before dispatch.
  // Fill in your real account details below. Rows with empty "details" are hidden.
  // Until you fill them, customers are told you will WhatsApp the account details.
  codCity: "Karachi",
  advanceAccounts: [
    { label: "Bank Transfer", details: "" },   // e.g. "Meezan Bank • Title: Your Name • IBAN: PK00 XXXX ..."
    { label: "JazzCash", details: "" },        // e.g. "0300 1234567 • Title: Your Name"
    { label: "EasyPaisa", details: "" }        // e.g. "0300 1234567 • Title: Your Name"
  ],

  products: [
    {
      id: "fp-signature-promise",
      name: "The Promise — Signature",
      house: "FRAGRANCE PROMISE",
      subtitle: "Smoky Amber, Jasmine & Royal Woods",
      category: "men",
      scentFamily: "woody",
      origin: "France",
      badge: "12 Ghanta Promise",
      concentration: "50% Pure Oil Extrait",
      longevity: "12–14 Hours",
      projection: "Beast Mode",
      occasion: "Weddings, Evening & Signature Wear",
      image: "assets/images/fp-signature.jpg",
      description:
        "Our flagship Fragrance Promise creation crafted with French & Dubai reserve oils. Deep smoky amberwood layered with warm spices and white florals.",
      notes: {
        top: ["Saffron", "Bergamot", "Black Cardamom"],
        heart: ["White Jasmine", "Smoky Woods", "Amber"],
        base: ["Royal Oud", "Resins", "Warm Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-stronger-with-you",
      name: "Stronger With You Intensely",
      house: "Emporio Armani",
      subtitle: "Meetha Wala King • Toffee, Cinnamon & Vanilla",
      category: "men",
      scentFamily: "oriental",
      origin: "France",
      badge: "50% Pure Oil",
      concentration: "50% Pure Oil Extrait",
      longevity: "12–14 Hours",
      projection: "Room-Filling",
      occasion: "Date Nights, Parties & Evenings",
      image: "assets/images/fp-stronger-with-you.jpg",
      description:
        "Karachi's viral 'Meetha Wala King' edition blended from French imported oil at 50% strength. Rich caramelized toffee, warm cinnamon, and roasted vanilla.",
      notes: {
        top: ["Pink Pepper", "Juniper", "Violet"],
        heart: ["Toffee", "Cinnamon", "Lavender"],
        base: ["Madagascar Vanilla", "Amber", "Tonka Bean"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "Bestseller • Fast Moving"
    },
    {
      id: "fp-oud-wood",
      name: "Oud Wood",
      house: "Tom Ford",
      subtitle: "Smoky Agarwood, Sandalwood & Tonka",
      category: "men",
      scentFamily: "woody",
      origin: "Dubai",
      badge: "12 Ghanta Promise",
      concentration: "45% Imported Oud Extrait",
      longevity: "12+ Hours",
      projection: "Strong & Classy",
      occasion: "Formal Events, Jummah & Nights",
      image: "assets/images/fp-oud-wood.jpg",
      description:
        "Authentic Dubai-sourced smoky oud softened with creamy sandalwood, rosewood, and warm amber. Delivered in our FP box with velvet pouch.",
      notes: {
        top: ["Rosewood", "Cardamom", "Pepper"],
        heart: ["Smoky Oud", "Sandalwood", "Vetiver"],
        base: ["Tonka Bean", "Amber", "Vanilla"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Velvet Pouch Included"
    },
    {
      id: "fp-sauvage-elixir",
      name: "Sauvage Elixir",
      house: "Dior",
      subtitle: "Calabrian Bergamot, Ambroxan & Spices",
      category: "men",
      scentFamily: "fresh",
      origin: "France",
      badge: "Karachi #1 Men",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "High Projection",
      occasion: "Daily Wear, University & Hangouts",
      image: "assets/images/scent-oud-dark.jpg",
      description:
        "Karachi's top-requested masculine scent made with pure French oil. Crisp peppery bergamot over magnetic ambroxan and warm woody spice.",
      notes: {
        top: ["Calabrian Bergamot", "Nutmeg", "Cardamom"],
        heart: ["Lavender", "Sichuan Pepper", "Elemi"],
        base: ["Ambroxan", "Sandalwood", "Licorice Wood"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • High Demand"
    },
    {
      id: "fp-aventus-royal",
      name: "Aventus Royal",
      house: "Creed",
      subtitle: "Smoked Pineapple, Birch & Blackcurrant",
      category: "men",
      scentFamily: "woody",
      origin: "France",
      badge: "Executive Choice",
      concentration: "45% French Oil Extrait",
      longevity: "10–12 Hours",
      projection: "Strong",
      occasion: "Office, Meetings & Weddings",
      image: "assets/images/scent-aventus.jpg",
      description:
        "The iconic boss fragrance crafted with high-grade French concentrate. Juicy grilled pineapple and bergamot resting on smoky birch wood and oakmoss.",
      notes: {
        top: ["Pineapple", "Blackcurrant", "Bergamot"],
        heart: ["Birch Smoke", "Moroccan Jasmine", "Patchouli"],
        base: ["Oakmoss", "Musk", "Ambergris"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-bleu-noir",
      name: "Bleu de Style (Bleu Noir)",
      house: "Chanel",
      subtitle: "Grapefruit, Ginger, Incense & Cedar",
      category: "men",
      scentFamily: "fresh",
      origin: "Switzerland",
      badge: "Office Essential",
      concentration: "40% Swiss Oil Extrait",
      longevity: "10–12 Hours",
      projection: "Clean & Refined",
      occasion: "Corporate Office & Summer Days",
      image: "assets/images/scent-fresh.jpg",
      description:
        "Formulated with crisp Swiss imported oil for effortless everyday elegance. Bright citrus and fresh ginger dry down into smooth cedar and incense.",
      notes: {
        top: ["Grapefruit", "Lemon", "Mint"],
        heart: ["Ginger", "Nutmeg", "Jasmine"],
        base: ["Incense", "Cedarwood", "Vetiver"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-rouge-540",
      name: "Baccarat Rouge 540 Extrait",
      house: "Maison Francis Kurkdjian",
      subtitle: "Red Saffron, Ambergris & Cedarwood",
      category: "unisex",
      scentFamily: "oriental",
      origin: "France",
      badge: "Viral Luxury",
      concentration: "50% French Oil Extrait",
      longevity: "12–14 Hours",
      projection: "Unforgettable Trail",
      occasion: "Weddings, Valima & Luxury Gifting",
      image: "assets/images/hero-perfume.jpg",
      description:
        "A mesmerizing sweet-amber aura made from premium French oil. Warm spun saffron and bitter almond glide into glowing ambergris and cedar.",
      notes: {
        top: ["Red Saffron", "Bitter Almond"],
        heart: ["Egyptian Jasmine", "Cedarwood"],
        base: ["Ambergris", "Woody Musk", "Spun Sugar"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "Bestseller • Limited Batch"
    },
    {
      id: "fp-janan-gold",
      name: "Janan Gold",
      house: "J. (Junaid Jamshed)",
      subtitle: "Bergamot, White Amber & Warm Cedar",
      category: "men",
      scentFamily: "woody",
      origin: "France",
      badge: "Pakistan Favorite",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "Strong & Crowd-Pleasing",
      occasion: "Daily Wear, Jummah & Weddings",
      image: "assets/images/fp-signature.jpg",
      description:
        "One of Pakistan's all-time favorite signatures upgraded with high-density French oil so it projects smoothly all day without fading.",
      notes: {
        top: ["Bergamot", "Blackcurrant", "Pink Pepper"],
        heart: ["White Amber", "Patchouli", "Rose"],
        base: ["Cedarwood", "Oakmoss", "Clean Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-zarar-gold",
      name: "Zarar Gold",
      house: "J. (Junaid Jamshed)",
      subtitle: "Warm Spices, Oud & Creamy Sandalwood",
      category: "men",
      scentFamily: "woody",
      origin: "Switzerland",
      badge: "Classic Pakistani",
      concentration: "42% Swiss Oil Extrait",
      longevity: "10–12 Hours",
      projection: "Balanced & Warm",
      occasion: "Shalwar Kameez, Office & Dinners",
      image: "assets/images/fp-oud-wood.jpg",
      description:
        "Rich Eastern-meets-Western woody spice crafted with smooth Swiss oil. Ideal for traditional wear and formal evening gatherings.",
      notes: {
        top: ["Cardamom", "Mandarin", "Nutmeg"],
        heart: ["Oud Accord", "Rosewood", "Vetiver"],
        base: ["Sandalwood", "Amber", "Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-hawas-ice",
      name: "Hawas Ice",
      house: "Rasasi",
      subtitle: "Frosted Plum, Lemon & Aquatic Amber",
      category: "men",
      scentFamily: "fresh",
      origin: "Dubai",
      badge: "Karachi Viral Hit",
      concentration: "45% Dubai Oil Extrait",
      longevity: "12+ Hours",
      projection: "Compliment Magnet",
      occasion: "Hot Weather, University & Hangouts",
      image: "assets/images/scent-fresh.jpg",
      description:
        "Sweet, icy, and loud — Karachi's #1 summer compliment-getter sourced with high-grade Dubai oil. Fresh Italian lemon and plum over crisp ambergris.",
      notes: {
        top: ["Italian Lemon", "Frozen Apple", "Star Anise"],
        heart: ["Plum", "Orange Blossom", "Cardamom"],
        base: ["Driftwood", "Ambergris", "Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "Fast Selling • In Stock"
    },
    {
      id: "fp-khamrah-qahwa",
      name: "Khamrah Qahwa",
      house: "Lattafa",
      subtitle: "Roasted Coffee, Dates, Cinnamon & Praline",
      category: "unisex",
      scentFamily: "oriental",
      origin: "Dubai",
      badge: "Sweet Gourmand",
      concentration: "50% Dubai Oil Extrait",
      longevity: "12–14 Hours",
      projection: "Beast Mode",
      occasion: "Evenings, Winter & Coffee Lovers",
      image: "assets/images/fp-stronger-with-you.jpg",
      description:
        "Rich Arabian roasted coffee meets spiced cinnamon, sweet dates, and creamy praline. Crafted with concentrated Dubai oil for maximum longevity.",
      notes: {
        top: ["Cardamom", "Ginger", "Cinnamon"],
        heart: ["Praline", "Candied Fruits", "White Flowers"],
        base: ["Arabica Coffee", "Vanilla", "Tonka Bean"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-eros",
      name: "Eros",
      house: "Versace",
      subtitle: "Crisp Mint, Green Apple & Warm Vanilla",
      category: "men",
      scentFamily: "oriental",
      origin: "France",
      badge: "Youth Favorite",
      concentration: "45% French Oil Extrait",
      longevity: "11–13 Hours",
      projection: "Loud & Energetic",
      occasion: "Parties, Nights Out & Gifting",
      image: "assets/images/scent-fresh.jpg",
      description:
        "Bold minty freshness crashing into sweet green apple, tonka bean, and Madagascar vanilla — blended with concentrated French oil.",
      notes: {
        top: ["Mint Leaves", "Green Apple", "Italian Lemon"],
        heart: ["Tonka Bean", "Ambroxan", "Geranium"],
        base: ["Madagascar Vanilla", "Vetiver", "Cedar"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-1-million",
      name: "1 Million",
      house: "Paco Rabanne",
      subtitle: "Blood Mandarin, Cinnamon, Amber & Leather",
      category: "men",
      scentFamily: "oriental",
      origin: "France",
      badge: "Party Classic",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "Strong",
      occasion: "Weddings, Mehndi & Night Events",
      image: "assets/images/hero-perfume.jpg",
      description:
        "Sweet spiced gold-bar energy crafted from pure French oil. Juicy mandarin and cinnamon bark layered over warm amber and smooth leather.",
      notes: {
        top: ["Blood Mandarin", "Grapefruit", "Mint"],
        heart: ["Cinnamon", "Spicy Rose"],
        base: ["Amber", "Leather", "Patchouli"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-white-oud",
      name: "White Oud Royal",
      house: "Arabian Oud",
      subtitle: "Clean White Oud, Cardamom & Soft Musk",
      category: "unisex",
      scentFamily: "woody",
      origin: "Dubai",
      badge: "Dubai Heritage",
      concentration: "45% Dubai Oil Extrait",
      longevity: "12+ Hours",
      projection: "Smooth & Long",
      occasion: "Jummah, Eid & Family Gatherings",
      image: "assets/images/fp-giftbox.jpg",
      description:
        "Non-harsh, silky Arabian white oud imported from Dubai. Blended with green cardamom and clean white musk — universally loved across Pakistan.",
      notes: {
        top: ["Green Cardamom", "Citrus Peel"],
        heart: ["White Oud", "Cashmere", "Rose"],
        base: ["White Musk", "Golden Amber", "Sandalwood"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Gift Box Ready"
    },
    {
      id: "fp-ombre-nomade",
      name: "Ombre Nomade",
      house: "Louis Vuitton",
      subtitle: "Smoky Agarwood, Incense, Raspberry & Saffron",
      category: "unisex",
      scentFamily: "woody",
      origin: "Dubai",
      badge: "Ultra Niche",
      concentration: "50% Dubai & French Reserve",
      longevity: "14+ Hours",
      projection: "Nuclear Trail",
      occasion: "Winter Nights & Luxury Events",
      image: "assets/images/scent-oud-dark.jpg",
      description:
        "Deep royal oud infused with dark raspberry, smoky incense, and rose — formulated at 50% oil strength for buyers who demand elite presence.",
      notes: {
        top: ["Raspberry", "Saffron"],
        heart: ["Turkish Rose", "Birch", "Geranium"],
        base: ["Agarwood (Oud)", "Incense", "Amberwood"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "Limited Batch • In Stock"
    },
    {
      id: "fp-hacivat",
      name: "Hacivat",
      house: "Nishane",
      subtitle: "Pineapple, Grapefruit, Oakmoss & Cedar",
      category: "unisex",
      scentFamily: "woody",
      origin: "France",
      badge: "Niche Bestseller",
      concentration: "48% French Oil Extrait",
      longevity: "12–14 Hours",
      projection: "Beast Mode",
      occasion: "Office, Summer & Formal Wear",
      image: "assets/images/scent-aventus.jpg",
      description:
        "Sharper, greener, and longer-lasting cousin of classic pineapple-wood scents, crafted with top-grade French oil and rich oakmoss.",
      notes: {
        top: ["Pineapple", "Grapefruit", "Bergamot"],
        heart: ["Cedarwood", "Patchouli", "Jasmine"],
        base: ["Oakmoss", "Clearwood"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-acqua-profondo",
      name: "Acqua di Gio Profondo",
      house: "Giorgio Armani",
      subtitle: "Sea Breeze, Bergamot & Rosemary",
      category: "unisex",
      scentFamily: "fresh",
      origin: "Switzerland",
      badge: "Karachi Summer Pick",
      concentration: "38% Swiss Oil Extrait",
      longevity: "9–11 Hours",
      projection: "Fresh & Cooling",
      occasion: "Hot Summers, Gym & Daily Wear",
      image: "assets/images/scent-fresh.jpg",
      description:
        "Built specifically to stay crisp in Karachi's coastal humidity using pure Swiss marine-citrus oils, green mandarin, and mineral woods.",
      notes: {
        top: ["Green Mandarin", "Sea Notes", "Bergamot"],
        heart: ["Rosemary", "Lavender", "Cypress"],
        base: ["Mineral Amber", "Patchouli", "Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Summer Bestseller"
    },
    {
      id: "fp-bombshell",
      name: "Bombshell Passion",
      house: "Victoria's Secret",
      subtitle: "Passionfruit, Peony & Vanilla Orchid",
      category: "women",
      scentFamily: "floral",
      origin: "Switzerland",
      badge: "Women's #1",
      concentration: "40% Swiss Oil Extrait",
      longevity: "10–12 Hours",
      projection: "Bright & Feminine",
      occasion: "University, Brunch & Gift Sets",
      image: "assets/images/scent-floral.jpg",
      description:
        "Karachi's most popular women's everyday scent made with authentic Swiss imported oil. Sparkly passionfruit, soft pink peony, and creamy orchid.",
      notes: {
        top: ["Purple Passionfruit", "Grapefruit", "Strawberry"],
        heart: ["Shangri-La Peony", "Jasmine"],
        base: ["Vanilla Orchid", "Soft Musk", "Blonde Woods"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Most Gifted"
    },
    {
      id: "fp-coco-mademoiselle",
      name: "Coco Mademoiselle Velvet",
      house: "Chanel",
      subtitle: "Sicilian Orange, Turkish Rose & Patchouli",
      category: "women",
      scentFamily: "floral",
      origin: "France",
      badge: "Bridal Favorite",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "Graceful & Rich",
      occasion: "Bridal Gifts, Dinners & Formals",
      image: "assets/images/scent-floral.jpg",
      description:
        "Timeless Parisian chic crafted from fine French oil. Sparkling citrus opens into lush Turkish rose and sophisticated warm patchouli.",
      notes: {
        top: ["Sicilian Orange", "Bergamot"],
        heart: ["Turkish Rose", "Jasmine"],
        base: ["Patchouli", "Vanilla", "White Musk"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Gift Ready"
    },
    {
      id: "fp-libre-intense",
      name: "Libre Intense",
      house: "Yves Saint Laurent (YSL)",
      subtitle: "French Lavender, Orange Blossom & Vanilla",
      category: "women",
      scentFamily: "floral",
      origin: "France",
      badge: "Boss Lady Scent",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "Strong & Elegant",
      occasion: "Office, Weddings & Dinner Dates",
      image: "assets/images/scent-floral.jpg",
      description:
        "Warm golden floral intensity crafted from French imported oil — blending crisp lavender with glowing Moroccan orange blossom and Madagascar vanilla.",
      notes: {
        top: ["Mandarin", "French Lavender", "Bergamot"],
        heart: ["Orange Blossom", "Jasmine Sambac", "Orchid"],
        base: ["Madagascar Vanilla", "Tonka Bean", "Ambergris"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-black-opium",
      name: "Black Opium",
      house: "Yves Saint Laurent (YSL)",
      subtitle: "Black Coffee, White Flowers & Vanilla",
      category: "women",
      scentFamily: "oriental",
      origin: "France",
      badge: "Night Glamour",
      concentration: "45% French Oil Extrait",
      longevity: "12+ Hours",
      projection: "Sweet & Magnetic",
      occasion: "Parties, Weddings & Winter Nights",
      image: "assets/images/scent-oud-dark.jpg",
      description:
        "Addictive dark coffee and sweet pear wrapped in jasmine and rich vanilla — formulated with French imported oil for 12-hour evening staying power.",
      notes: {
        top: ["Pear", "Pink Pepper", "Orange Blossom"],
        heart: ["Black Coffee", "Jasmine", "Bitter Almond"],
        base: ["Vanilla", "Patchouli", "Cedarwood"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    },
    {
      id: "fp-good-girl",
      name: "Good Girl Noir",
      house: "Carolina Herrera",
      subtitle: "Roasted Tonka, Jasmine & Dark Cocoa",
      category: "women",
      scentFamily: "oriental",
      origin: "Switzerland",
      badge: "Evening Glam",
      concentration: "45% Swiss Oil Extrait",
      longevity: "12+ Hours",
      projection: "Bold & Sweet",
      occasion: "Evening Events, Weddings & Parties",
      image: "assets/images/scent-oud-dark.jpg",
      description:
        "Sweet, confident, and seductive Swiss-oil blend combining creamy almond and white tuberose with warm roasted tonka bean and cocoa.",
      notes: {
        top: ["Sweet Almond", "Coffee", "Bergamot"],
        heart: ["Jasmine Sambac", "Tuberose"],
        base: ["Roasted Tonka", "Cocoa", "Vanilla"]
      },
      variants: FP_STANDARD_VARIANTS,
      stockStatus: "In Stock • Ready to Pack"
    }
  ],

  reviews: [
    {
      name: "Hamza Tariq",
      city: "Karachi (DHA)",
      product: "Stronger With You Intensely (100ml)",
      rating: 5,
      text: "Same day Karachi mein rider parcel de gaya. French oil ki quality clearly feel hoti hai — Meetha Wala King subah se raat tak last karta hai."
    },
    {
      name: "Ayesha Kamran",
      city: "Karachi (Gulshan)",
      product: "Bombshell Passion & YSL Libre",
      rating: 5,
      text: "Swiss aur French oil wale dono scents bilkul original vibe dete hain aur packing itni royal thi ke gift dene mein maza aa gaya."
    },
    {
      name: "Usman Sheikh",
      city: "Lahore",
      product: "Dior Sauvage Elixir & Lattafa Khamrah",
      rating: 5,
      text: "Karachi se Lahore 2 din mein safely pahunch gaya. Velvet pouch aur bubble wrap se bottle bilkul safe mili aur 12 ghanta promise 100% sach nikla."
    }
  ]
};