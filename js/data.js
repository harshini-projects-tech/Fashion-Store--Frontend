(function (global) {
  "use strict";

  const CATEGORIES = ["All", "Outerwear", "Dresses", "Knitwear", "Trousers", "Accessories"];

  const DEFAULT_PRODUCTS = [
    {
      id: "prod-101",
      title: "Double-Faced Wool Trench",
      category: "Outerwear",
      brand: "Atelier Véra",
      price: 380,
      rating: 4.9,
      stock: 14,
      material: "100% Merino Wool",
      badge: "Signature",
      color: "Warm Camel",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80",
      description: "Unlined hand-finished merino wool trench with wide storm lapels and a detachable waist tie.",
      createdAt: 1730000001000
    },
    {
      id: "prod-102",
      title: "Bias-Cut Mulberry Silk Dress",
      category: "Dresses",
      brand: "Maison Élan",
      price: 295,
      rating: 4.8,
      stock: 9,
      material: "100% Mulberry Silk",
      badge: "New Arrival",
      color: "Champagne Ivory",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
      description: "Fluid ankle-skimming slip silhouette cut on the bias in lustrous heavyweight silk charmeuse.",
      createdAt: 1730000002000
    },
    {
      id: "prod-103",
      title: "Cashmere Ribbed Mock-Neck",
      category: "Knitwear",
      brand: "Atelier Véra",
      price: 210,
      rating: 4.9,
      stock: 22,
      material: "Mongolian Cashmere",
      badge: "Bestseller",
      color: "Oatmeal Melange",
      sizes: ["XS", "S", "M", "L", "XL"],
      image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80",
      description: "Lofty two-ply Mongolian cashmere knit featuring dropped shoulders and refined tubular trims.",
      createdAt: 1730000003000
    },
    {
      id: "prod-104",
      title: "Pleated Wide-Leg Wool Trousers",
      category: "Trousers",
      brand: "Studio Nord",
      price: 185,
      rating: 4.6,
      stock: 18,
      material: "Virgin Wool Blend",
      badge: "",
      color: "Charcoal Slate",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80",
      description: "High-waisted tailored trousers with crisp double front pleats and fluid drape through the leg.",
      createdAt: 1730000004000
    },
    {
      id: "prod-105",
      title: "Structured Leather Crossbody",
      category: "Accessories",
      brand: "Atelier Véra",
      price: 260,
      rating: 4.7,
      stock: 7,
      material: "Italian Calfskin",
      badge: "Limited",
      color: "Espresso Noir",
      sizes: ["One Size"],
      image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
      description: "Vegetable-tanned Italian calfskin bag finished with brushed brass hardware and suede lining.",
      createdAt: 1730000005000
    },
    {
      id: "prod-106",
      title: "Cropped Bouclé Atelier Jacket",
      category: "Outerwear",
      brand: "Maison Élan",
      price: 340,
      rating: 4.8,
      stock: 11,
      material: "Cotton-Wool Bouclé",
      badge: "New Arrival",
      color: "Ecru Tweed",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
      description: "Boxy collarless jacket woven from textured cotton-wool bouclé with horn buttons.",
      createdAt: 1730000006000
    },
    {
      id: "prod-107",
      title: "Draped Linen Midi Dress",
      category: "Dresses",
      brand: "Atelier Véra",
      price: 145,
      rating: 4.5,
      stock: 25,
      material: "European Flax Linen",
      badge: "",
      color: "Terracotta Clay",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80",
      description: "Breathable European flax linen dress with sculpted waist tucks and concealed side pockets.",
      createdAt: 1730000007000
    },
    {
      id: "prod-108",
      title: "Merino Cable-Knit Cardigan",
      category: "Knitwear",
      brand: "Studio Nord",
      price: 165,
      rating: 4.7,
      stock: 16,
      material: "Australian Merino",
      badge: "",
      color: "Cream Stone",
      sizes: ["S", "M", "L"],
      image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80",
      description: "Relaxed heritage cable cardigan spun from extra-fine Australian merino wool.",
      createdAt: 1730000008000
    },
    {
      id: "prod-109",
      title: "Silk Twill Printed Foulard",
      category: "Accessories",
      brand: "Maison Élan",
      price: 95,
      rating: 4.4,
      stock: 32,
      material: "100% Silk Twill",
      badge: "Gift Pick",
      color: "Bronze & Ivory",
      sizes: ["One Size"],
      image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
      description: "Hand-rolled square silk scarf featuring a geometric architectural border print.",
      createdAt: 1730000009000
    },
    {
      id: "prod-110",
      title: "Relaxed Cupro Satin Cargo Pant",
      category: "Trousers",
      brand: "Studio Nord",
      price: 138,
      rating: 4.5,
      stock: 19,
      material: "Cupro Satin Blend",
      badge: "",
      color: "Olive Umber",
      sizes: ["XS", "S", "M", "L"],
      image: "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80",
      description: "Soft-washed cupro blend trousers pairing utilitarian patch pockets with an elevated satin sheen.",
      createdAt: 1730000010000
    }
  ];

  function createPlaceholderSvg(title, category) {
    const safeTitle = String(title || "Atelier Piece").slice(0, 28);
    const safeCat = String(category || "Collection").toUpperCase();
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
        <defs>
          <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f2ebe2" />
            <stop offset="100%" stop-color="#dfd3c3" />
          </linearGradient>
        </defs>
        <rect width="600" height="800" fill="url(#g)" />
        <rect x="36" y="36" width="528" height="728" fill="none" stroke="#9a6b4c" stroke-opacity="0.35" stroke-width="1.5" />
        <text x="300" y="355" text-anchor="middle" font-family="Georgia, serif" font-size="22" letter-spacing="5" fill="#7d5439">${safeCat.replace(/[<>&"]/g, "")}</text>
        <text x="300" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="600" fill="#18181b">${safeTitle.replace(/[<>&"]/g, "")}</text>
        <text x="300" y="455" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="3" fill="#635f59">ATELIER VÉRA STUDIO</text>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  global.AtelierData = {
    CATEGORIES,
    DEFAULT_PRODUCTS,
    createPlaceholderSvg
  };
})(window);
