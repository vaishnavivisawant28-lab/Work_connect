export interface City {
  slug: string;
  name_en: string;
  name_hi: string;
  latitude: number;
  longitude: number;
}

export const CITIES: City[] = [
  { slug: "mumbai", name_en: "Mumbai", name_hi: "मुंबई", latitude: 19.076, longitude: 72.8777 },
  { slug: "delhi", name_en: "Delhi", name_hi: "दिल्ली", latitude: 28.6139, longitude: 77.209 },
  { slug: "bengaluru", name_en: "Bengaluru", name_hi: "बेंगलुरु", latitude: 12.9716, longitude: 77.5946 },
  { slug: "hyderabad", name_en: "Hyderabad", name_hi: "हैदराबाद", latitude: 17.385, longitude: 78.4867 },
  { slug: "chennai", name_en: "Chennai", name_hi: "चेन्नई", latitude: 13.0827, longitude: 80.2707 },
  { slug: "kolkata", name_en: "Kolkata", name_hi: "कोलकाता", latitude: 22.5726, longitude: 88.3639 },
  { slug: "ahmedabad", name_en: "Ahmedabad", name_hi: "अहमदाबाद", latitude: 23.0225, longitude: 72.5714 },
  { slug: "pune", name_en: "Pune", name_hi: "पुणे", latitude: 18.5204, longitude: 73.8567 },
  { slug: "jaipur", name_en: "Jaipur", name_hi: "जयपुर", latitude: 26.9124, longitude: 75.7873 },
  { slug: "lucknow", name_en: "Lucknow", name_hi: "लखनऊ", latitude: 26.8467, longitude: 80.9462 },
  { slug: "kanpur", name_en: "Kanpur", name_hi: "कानपुर", latitude: 26.4499, longitude: 80.3319 },
  { slug: "nagpur", name_en: "Nagpur", name_hi: "नागपुर", latitude: 21.1458, longitude: 79.0882 },
  { slug: "indore", name_en: "Indore", name_hi: "इंदौर", latitude: 22.7196, longitude: 75.8577 },
  { slug: "bhopal", name_en: "Bhopal", name_hi: "भोपाल", latitude: 23.2599, longitude: 77.4126 },
  { slug: "patna", name_en: "Patna", name_hi: "पटना", latitude: 25.5941, longitude: 85.1376 },
  { slug: "surat", name_en: "Surat", name_hi: "सूरत", latitude: 21.1702, longitude: 72.8311 },
  { slug: "vadodara", name_en: "Vadodara", name_hi: "वडोदरा", latitude: 22.3072, longitude: 73.1812 },
  { slug: "ludhiana", name_en: "Ludhiana", name_hi: "लुधियाना", latitude: 30.9, longitude: 75.8573 },
  { slug: "agra", name_en: "Agra", name_hi: "आगरा", latitude: 27.1767, longitude: 78.0081 },
  { slug: "nashik", name_en: "Nashik", name_hi: "नाशिक", latitude: 19.9975, longitude: 73.7898 },
  { slug: "chandigarh", name_en: "Chandigarh", name_hi: "चंडीगढ़", latitude: 30.7333, longitude: 76.7794 },
  { slug: "kochi", name_en: "Kochi", name_hi: "कोच्चि", latitude: 9.9312, longitude: 76.2673 },
  { slug: "guwahati", name_en: "Guwahati", name_hi: "गुवाहाटी", latitude: 26.1445, longitude: 91.7362 },
  { slug: "bhubaneswar", name_en: "Bhubaneswar", name_hi: "भुवनेश्वर", latitude: 20.2961, longitude: 85.8245 },
  { slug: "dehradun", name_en: "Dehradun", name_hi: "देहरादून", latitude: 30.3165, longitude: 78.0322 },
  { slug: "other", name_en: "Other City", name_hi: "अन्य शहर", latitude: 0, longitude: 0 },
];

export const CITY_SLUGS = new Set(CITIES.map((c) => c.slug));
