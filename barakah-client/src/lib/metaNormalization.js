/**
 * Shared normalization helpers for Meta Browser Pixel (Advanced Matching)
 * and Meta Server Conversions API (CAPI) so Browser and Server send identical
 * formatted/hashed values.
 */

const BENGALI_DIGITS = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function toAsciiDigits(text) {
  if (!text) return "";
  return String(text).replace(/[০-৯]/g, (ch) => BENGALI_DIGITS[ch] || ch);
}

/**
 * Normalizes Bangladesh & international phone numbers to digits-only with country code (e.g. 8801712345678).
 * Handles Bengali digits (০১৭...), 01..., +8801..., 008801..., 88001..., and 10-digit 17...
 */
export function normalizePhoneForMeta(phone) {
  if (!phone) return "";
  let digits = toAsciiDigits(phone).replace(/\D/g, "");
  if (!digits) return "";

  if (digits.startsWith("00880") && digits.length >= 15) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("88001") && digits.length === 14) {
    digits = "880" + digits.slice(4);
  } else if (digits.startsWith("01") && digits.length === 11) {
    digits = "88" + digits;
  } else if (/^1[3-9]\d{8}$/.test(digits)) {
    digits = "880" + digits;
  }

  return digits;
}

export function normalizeNamePartsForMeta(name) {
  if (!name) return { fn: "", ln: "" };
  const cleanName = String(name)
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const parts = cleanName.split(" ").filter(Boolean);
  return {
    fn: parts[0] || "",
    ln: parts.length > 1 ? parts.slice(1).join("") : "",
  };
}

export function normalizeCityOrStateForMeta(value) {
  if (!value) return "";
  return String(value).toLowerCase().replace(/[^a-z]/g, "");
}

/**
 * Ordered specifically:
 * 1. All 63 non-Dhaka districts (so "Dhaka Road, Cumilla" matches Cumilla, NOT Dhaka)
 * 2. Specific Dhaka metro areas & upazilas (so "Dhaka, Mirpur 10" gets zip 1216)
 * 3. Generic "dhaka" fallback LAST (zip 1200)
 *
 * `city` is already Meta-normalized (lowercase ASCII, no spaces).
 * `state` is the official Bangladesh Division (lowercase ASCII, no spaces).
 */
export const BD_LOCATIONS = [
  // Dhaka Division (outside Dhaka metro)
  { keywords: ["gazipur", "tongi", "sreepur", "kaliakoir", "গাজীপুর", "টঙ্গী"], city: "gazipur", state: "dhaka", zip: "1700" },
  { keywords: ["narayanganj", "siddhirganj", "fatullah", "sonargaon", "নারায়ণগঞ্জ", "নারায়ণগঞ্জ"], city: "narayanganj", state: "dhaka", zip: "1400" },
  { keywords: ["tangail", "টাঙ্গাইল"], city: "tangail", state: "dhaka", zip: "1900" },
  { keywords: ["narsingdi", "নরসিংদী"], city: "narsingdi", state: "dhaka", zip: "1600" },
  { keywords: ["faridpur", "ফরিদপুর"], city: "faridpur", state: "dhaka", zip: "7800" },
  { keywords: ["kishoreganj", "কিশোরগঞ্জ"], city: "kishoreganj", state: "dhaka", zip: "2300" },
  { keywords: ["manikganj", "মানিকগঞ্জ"], city: "manikganj", state: "dhaka", zip: "1800" },
  { keywords: ["munshiganj", "মুন্সীগঞ্জ", "মুন্সিগঞ্জ"], city: "munshiganj", state: "dhaka", zip: "1500" },
  { keywords: ["rajbari", "রাজবাড়ী", "রাজবাড়ি"], city: "rajbari", state: "dhaka", zip: "7700" },
  { keywords: ["madaripur", "মাদারীপুর"], city: "madaripur", state: "dhaka", zip: "7900" },
  { keywords: ["gopalganj", "গোপালগঞ্জ"], city: "gopalganj", state: "dhaka", zip: "8100" },
  { keywords: ["shariatpur", "শরীয়তপুর", "শরীয়তপুর"], city: "shariatpur", state: "dhaka", zip: "8000" },

  // Chattogram Division
  { keywords: ["coxs bazar", "cox's bazar", "coxsbazar", "কক্সবাজার"], city: "coxsbazar", state: "chattogram", zip: "4700" },
  { keywords: ["chittagong", "chattogram", "চট্টগ্রাম"], city: "chattogram", state: "chattogram", zip: "4000" },
  { keywords: ["cumilla", "comilla", "কুমিল্লা"], city: "cumilla", state: "chattogram", zip: "3500" },
  { keywords: ["feni", "ফেনী"], city: "feni", state: "chattogram", zip: "3900" },
  { keywords: ["brahmanbaria", "ব্রাহ্মণবাড়িয়া", "ব্রাহ্মণবাড়িয়া"], city: "brahmanbaria", state: "chattogram", zip: "3400" },
  { keywords: ["noakhali", "নোয়াখালী", "নোয়াখালী"], city: "noakhali", state: "chattogram", zip: "3800" },
  { keywords: ["chandpur", "চাঁদপুর"], city: "chandpur", state: "chattogram", zip: "3600" },
  { keywords: ["lakshmipur", "লক্ষ্মীপুর"], city: "lakshmipur", state: "chattogram", zip: "3700" },
  { keywords: ["rangamati", "রাঙ্গামাটি"], city: "rangamati", state: "chattogram", zip: "4500" },
  { keywords: ["bandarban", "বান্দরবান"], city: "bandarban", state: "chattogram", zip: "4600" },
  { keywords: ["khagrachhari", "খাগড়াছড়ি", "খাগড়াছড়ি"], city: "khagrachhari", state: "chattogram", zip: "4400" },

  // Rajshahi Division
  { keywords: ["rajshahi", "রাজশাহী"], city: "rajshahi", state: "rajshahi", zip: "6000" },
  { keywords: ["bogura", "bogra", "বগুড়া", "বগুড়া"], city: "bogura", state: "rajshahi", zip: "5800" },
  { keywords: ["pabna", "পাবনা"], city: "pabna", state: "rajshahi", zip: "6600" },
  { keywords: ["sirajganj", "সিরাজগঞ্জ"], city: "sirajganj", state: "rajshahi", zip: "6700" },
  { keywords: ["naogaon", "নওগাঁ"], city: "naogaon", state: "rajshahi", zip: "6500" },
  { keywords: ["natore", "নাটোর"], city: "natore", state: "rajshahi", zip: "6400" },
  { keywords: ["chapainawabganj", "chapai", "চাঁপাইনবাবগঞ্জ"], city: "chapainawabganj", state: "rajshahi", zip: "6300" },
  { keywords: ["joypurhat", "জয়পুরহাট", "জয়পুরহাট"], city: "joypurhat", state: "rajshahi", zip: "5900" },

  // Khulna Division
  { keywords: ["khulna", "খুলনা"], city: "khulna", state: "khulna", zip: "9000" },
  { keywords: ["jessore", "jashore", "যশোর"], city: "jessore", state: "khulna", zip: "7400" },
  { keywords: ["kushtia", "কুষ্টিয়া", "কুষ্টিয়া"], city: "kushtia", state: "khulna", zip: "7000" },
  { keywords: ["jhenaidah", "ঝিনাইদহ"], city: "jhenaidah", state: "khulna", zip: "7300" },
  { keywords: ["satkhira", "সাতক্ষীরা"], city: "satkhira", state: "khulna", zip: "9400" },
  { keywords: ["bagerhat", "বাগেরহাট"], city: "bagerhat", state: "khulna", zip: "9300" },
  { keywords: ["chuadanga", "চুয়াডাঙ্গা", "চুয়াডাঙ্গা"], city: "chuadanga", state: "khulna", zip: "7200" },
  { keywords: ["magura", "মাগুরা"], city: "magura", state: "khulna", zip: "7600" },
  { keywords: ["meherpur", "মেহেরপুর"], city: "meherpur", state: "khulna", zip: "7100" },
  { keywords: ["narail", "নড়াইল", "নড়াইল"], city: "narail", state: "khulna", zip: "7500" },

  // Barishal Division
  { keywords: ["barisal", "barishal", "বরিশাল"], city: "barisal", state: "barishal", zip: "8200" },
  { keywords: ["patuakhali", "পটুয়াখালী", "পটুয়াখালী"], city: "patuakhali", state: "barishal", zip: "8600" },
  { keywords: ["bhola", "ভোলা"], city: "bhola", state: "barishal", zip: "8300" },
  { keywords: ["pirojpur", "পিরোজপুর"], city: "pirojpur", state: "barishal", zip: "8500" },
  { keywords: ["barguna", "বরগুনা"], city: "barguna", state: "barishal", zip: "8700" },
  { keywords: ["jhalokati", "ঝালকাঠি"], city: "jhalokati", state: "barishal", zip: "8400" },

  // Sylhet Division
  { keywords: ["sylhet", "সিলেট"], city: "sylhet", state: "sylhet", zip: "3100" },
  { keywords: ["moulvibazar", "মৌলভীবাজার"], city: "moulvibazar", state: "sylhet", zip: "3200" },
  { keywords: ["habiganj", "হবিগঞ্জ"], city: "habiganj", state: "sylhet", zip: "3300" },
  { keywords: ["sunamganj", "সুনামগঞ্জ"], city: "sunamganj", state: "sylhet", zip: "3000" },

  // Rangpur Division
  { keywords: ["rangpur", "রংপুর"], city: "rangpur", state: "rangpur", zip: "5400" },
  { keywords: ["dinajpur", "দিনাজপুর"], city: "dinajpur", state: "rangpur", zip: "5200" },
  { keywords: ["kurigram", "কুড়িগ্রাম", "কুড়িগ্রাম"], city: "kurigram", state: "rangpur", zip: "5600" },
  { keywords: ["gaibandha", "গাইবান্ধা"], city: "gaibandha", state: "rangpur", zip: "5700" },
  { keywords: ["nilphamari", "নীলফামারী"], city: "nilphamari", state: "rangpur", zip: "5300" },
  { keywords: ["lalmonirhat", "লালমনিরহাট"], city: "lalmonirhat", state: "rangpur", zip: "5500" },
  { keywords: ["thakurgaon", "ঠাকুরগাঁও"], city: "thakurgaon", state: "rangpur", zip: "5100" },
  { keywords: ["panchagarh", "পঞ্চগড়", "পঞ্চগড়"], city: "panchagarh", state: "rangpur", zip: "5000" },

  // Mymensingh Division
  { keywords: ["mymensingh", "ময়মনসিংহ", "ময়মনসিংহ"], city: "mymensingh", state: "mymensingh", zip: "2200" },
  { keywords: ["jamalpur", "জামালপুর"], city: "jamalpur", state: "mymensingh", zip: "2000" },
  { keywords: ["netrokona", "নেত্রকোণা", "নেত্রকোনা"], city: "netrokona", state: "mymensingh", zip: "2400" },
  { keywords: ["sherpur", "শেরপুর"], city: "sherpur", state: "mymensingh", zip: "2100" },

  // Dhaka Metro Areas & Upazilas (checked after other districts)
  { keywords: ["mirpur", "মিরপুর"], city: "dhaka", state: "dhaka", zip: "1216" },
  { keywords: ["uttara", "উত্তরা"], city: "dhaka", state: "dhaka", zip: "1230" },
  { keywords: ["dhanmondi", "ধানমন্ডি"], city: "dhaka", state: "dhaka", zip: "1209" },
  { keywords: ["gulshan", "banani", "badda", "গুলশান", "বনানী", "বাড্ডা"], city: "dhaka", state: "dhaka", zip: "1212" },
  { keywords: ["mohammadpur", "মোহাম্মদপুর"], city: "dhaka", state: "dhaka", zip: "1207" },
  { keywords: ["motijheel", "paltan", "মতিঝিল", "পল্টন"], city: "dhaka", state: "dhaka", zip: "1000" },
  { keywords: ["jatrabari", "যাত্রাবাড়ী", "যাত্রাবাড়ি"], city: "dhaka", state: "dhaka", zip: "1204" },
  { keywords: ["khilgaon", "rampura", "খিলগাঁও", "রামপুরা"], city: "dhaka", state: "dhaka", zip: "1219" },
  { keywords: ["bashundhara", "বসুন্ধরা"], city: "dhaka", state: "dhaka", zip: "1229" },
  { keywords: ["savar", "ashulia", "সাভার", "আশুলিয়া", "আশুলিয়া"], city: "savar", state: "dhaka", zip: "1340" },
  { keywords: ["keraniganj", "কেরানীগঞ্জ", "কেরানিগঞ্জ"], city: "keraniganj", state: "dhaka", zip: "1310" },

  // Generic Dhaka fallback LAST
  { keywords: ["dhaka", "ঢাকা"], city: "dhaka", state: "dhaka", zip: "1200" },
];

const ASCII_KEYWORD_REGEX_CACHE = new Map();

function matchesKeyword(lowerAddress, kw) {
  if (/^[a-z0-9\s']+$/i.test(kw)) {
    let re = ASCII_KEYWORD_REGEX_CACHE.get(kw);
    if (!re) {
      const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      re = new RegExp(`\\b${escaped}\\b`, "i");
      ASCII_KEYWORD_REGEX_CACHE.set(kw, re);
    }
    return re.test(lowerAddress);
  }
  return lowerAddress.includes(kw);
}

const EXPLICIT_ZIP_REGEX =
  /(?:post(?:al)?\s*(?:code)?|zip(?:\s*code)?|pin|পোস্ট\s*কোড|ডাকঘর|dhaka|ঢাকা|chittagong|chattogram|চট্টগ্রাম|sylhet|সিলেট|rajshahi|রাজশাহী|khulna|খুলনা|barisal|barishal|বরিশাল|rangpur|রংপুর|mymensingh|ময়মনসিংহ|ময়মনসিংহ|cumilla|comilla|কুমিল্লা|gazipur|গাজীপুর|narayanganj|নারায়ণগঞ্জ|নারায়ণগঞ্জ)\s*[-:,]?\s*([1-9]\d{3})\b/i;

export function resolveLocation(address) {
  if (!address) return null;
  const normalizedAddr = toAsciiDigits(address);
  // Ignore common non-location phrases like "outside dhaka" / "dhaka road" / "dhaka highway" when matching
  const cleanedForDistrictMatch = normalizedAddr
    .toLowerCase()
    .replace(/\boutside\s+dhaka\b/g, " ")
    .replace(/ঢাকার\s*বাইরে/g, " ")
    .replace(/\bdhaka\s+(?:road|highway|trunk\s*road)\b/g, " ");

  const matched =
    BD_LOCATIONS.find((loc) =>
      loc.keywords.some((kw) => matchesKeyword(cleanedForDistrictMatch, kw))
    ) ||
    BD_LOCATIONS.find((loc) =>
      loc.keywords.some((kw) => matchesKeyword(normalizedAddr.toLowerCase(), kw))
    );

  const zipMatch = normalizedAddr.match(EXPLICIT_ZIP_REGEX);
  const explicitZip = zipMatch ? zipMatch[1] : null;

  if (matched) {
    return {
      city: matched.city,
      state: matched.state,
      zip: explicitZip || matched.zip,
    };
  }

  if (explicitZip) {
    return {
      city: "",
      state: "",
      zip: explicitZip,
    };
  }

  return null;
}
