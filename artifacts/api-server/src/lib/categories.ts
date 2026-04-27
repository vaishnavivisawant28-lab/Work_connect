export interface Category {
  slug: string;
  name_en: string;
  name_hi: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { slug: "plumbing", name_en: "Plumbing", name_hi: "नल का काम", icon: "Wrench" },
  { slug: "electrical", name_en: "Electrical", name_hi: "बिजली का काम", icon: "Zap" },
  { slug: "cleaning", name_en: "Cleaning", name_hi: "सफ़ाई", icon: "Brush" },
  { slug: "washing", name_en: "Washing", name_hi: "धुलाई", icon: "Shirt" },
  { slug: "painting", name_en: "Painting", name_hi: "रंगाई-पुताई", icon: "PaintBucket" },
  { slug: "carpentry", name_en: "Carpentry", name_hi: "बढ़ईगिरी", icon: "Hammer" },
  { slug: "construction", name_en: "Construction", name_hi: "निर्माण", icon: "HardHat" },
  { slug: "loading", name_en: "Loading / Unloading", name_hi: "हम्माली", icon: "Truck" },
  { slug: "gardening", name_en: "Gardening", name_hi: "बगीचा", icon: "Sprout" },
  { slug: "cooking", name_en: "Cooking", name_hi: "खाना बनाना", icon: "ChefHat" },
  { slug: "driving", name_en: "Driving", name_hi: "ड्राइविंग", icon: "Car" },
  { slug: "other", name_en: "Other", name_hi: "अन्य", icon: "MoreHorizontal" },
];

export const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug));
