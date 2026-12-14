/**
 * LOBO CEILING & INTERIORS — Centralized Site Configuration
 * ---------------------------------------------------------
 * Update all business contact details, WhatsApp number, social links,
 * and brand metadata in this single file. All sections on the website
 * read from window.LOBO_CONFIG automatically.
 */
window.LOBO_CONFIG = {
  brand: {
    shortName: "LOBO",
    fullName: "LOBO CEILING & INTERIORS",
    tagline: "Crafting Beautiful Spaces.",
    description:
      "Bespoke architectural ceiling design and precision installation for luxury residences, executive offices, and contemporary commercial interiors."
  },
  contact: {
    // Digits only with country code, no '+' or spaces (e.g., "918970215904")
    whatsappNumber: "918970215904",
    // Formatted display WhatsApp number
    whatsappDisplay: "+91 89702 15904",
    // Formatted display call number
    phoneDisplay: "+91 94491 71943",
    // Dialable tel URI
    phoneHref: "+919449171943",
    email: "loboelectricals@gmail.com",
    locationTitle: "Design Studio & Showroom",
    locationAddress: "Hegde Enclave, Ground Floor, Polali Dwara, BC Road, Mangalore-574211, Karnataka",
    hours: "Mon – Sat: 9:30 AM – 7:00 PM"
  },
  social: {
    instagram: "https://instagram.com/loboceilings",
    facebook: "https://facebook.com/loboceilings"
  },
  intro: {
    // Set to false to disable the 2.5s opening animation
    enabled: true,
    // If true, plays once per browser session so repeat visits/reloads stay snappy
    playOncePerSession: true
  }
};
