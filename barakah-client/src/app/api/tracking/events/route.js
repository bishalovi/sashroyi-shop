import { NextResponse } from "next/server";
import crypto from "crypto";

const DEFAULT_PIXEL_ID = "3090216584507410";
const DEFAULT_CAPI_TOKEN = "EAAN1ofCq9NUBSaUTZAgzfG4XJoOGP2xh2iZC3Q3Km7KyRxY24srJG6ZAb7ZAviKpQJC210vGGeZBWwCqZC0DUQfqhZBL1BzG7GSrZCHu9Xk0rRJoD1mV9eUwZAxP3tbuUOovVm2PiSCM824SVZBQGoZAlJJk6A2q3sKZBSFRsKx5viyISgFPyL0MaQNo4cTmE0ku5jyTfwZDZD";

const BD_LOCATIONS = [
  // Dhaka Division Districts & Key Metro Areas
  { keywords: ["mirpur", "মিরপুর"], city: "dhaka", zip: "1216" },
  { keywords: ["uttara", "উত্তরা"], city: "dhaka", zip: "1230" },
  { keywords: ["dhanmondi", "ধানমন্ডি"], city: "dhaka", zip: "1209" },
  { keywords: ["gulshan", "গুলশান", "banani", "বনানী", "badda", "বাড্ডা"], city: "dhaka", zip: "1212" },
  { keywords: ["mohammadpur", "মোহাম্মদপুর"], city: "dhaka", zip: "1207" },
  { keywords: ["motijheel", "মতিঝিল", "paltan", "পল্টন"], city: "dhaka", zip: "1000" },
  { keywords: ["jatrabari", "যাত্রাবাড়ী", "যাত্রাবাড়ি"], city: "dhaka", zip: "1204" },
  { keywords: ["khilgaon", "খিলগাঁও", "rampura", "রামপুরা"], city: "dhaka", zip: "1219" },
  { keywords: ["bashundhara", "বসুন্ধরা"], city: "dhaka", zip: "1229" },
  { keywords: ["savar", "সাভার", "ashulia", "আশুলিয়া", "আশুলিয়া"], city: "savar", zip: "1340" },
  { keywords: ["keraniganj", "কেরানীগঞ্জ", "কেরানিগঞ্জ"], city: "keraniganj", zip: "1310" },
  { keywords: ["dhaka", "ঢাকা"], city: "dhaka", zip: "1200" },
  { keywords: ["gazipur", "গাজীপুর", "tongi", "টঙ্গী"], city: "gazipur", zip: "1700" },
  { keywords: ["narayanganj", "নারায়ণগঞ্জ", "নারায়ণগঞ্জ"], city: "narayanganj", zip: "1400" },
  { keywords: ["tangail", "টাঙ্গাইল"], city: "tangail", zip: "1900" },
  { keywords: ["narsingdi", "নরসিংদী"], city: "narsingdi", zip: "1600" },
  { keywords: ["faridpur", "ফরিদপুর"], city: "faridpur", zip: "7800" },
  { keywords: ["kishoreganj", "কিশোরগঞ্জ"], city: "kishoreganj", zip: "2300" },
  { keywords: ["manikganj", "মানিকগঞ্জ"], city: "manikganj", zip: "1800" },
  { keywords: ["munshiganj", "মুন্সীগঞ্জ", "মুন্সিগঞ্জ"], city: "munshiganj", zip: "1500" },
  { keywords: ["rajbari", "রাজবাড়ী", "রাজবাড়ি"], city: "rajbari", zip: "7700" },
  { keywords: ["madaripur", "মাদারীপুর"], city: "madaripur", zip: "7900" },
  { keywords: ["gopalganj", "গোপালগঞ্জ"], city: "gopalganj", zip: "8100" },
  { keywords: ["shariatpur", "শরীয়তপুর", "শরীয়তপুর"], city: "shariatpur", zip: "8000" },

  // Chattogram Division
  { keywords: ["chittagong", "chattogram", "চট্টগ্রাম"], city: "chattogram", zip: "4000" },
  { keywords: ["cox", "কক্সবাজার"], city: "coxs bazar", zip: "4700" },
  { keywords: ["cumilla", "comilla", "কুমিল্লা"], city: "cumilla", zip: "3500" },
  { keywords: ["feni", "ফেনী"], city: "feni", zip: "3900" },
  { keywords: ["brahmanbaria", "ব্রাহ্মণবাড়িয়া", "ব্রাহ্মণবাড়িয়া"], city: "brahmanbaria", zip: "3400" },
  { keywords: ["noakhali", "নোয়াখালী", "নোয়াখালী"], city: "noakhali", zip: "3800" },
  { keywords: ["chandpur", "চাঁদপুর"], city: "chandpur", zip: "3600" },
  { keywords: ["lakshmipur", "লক্ষ্মীপুর"], city: "lakshmipur", zip: "3700" },
  { keywords: ["rangamati", "রাঙ্গামাটি"], city: "rangamati", zip: "4500" },
  { keywords: ["bandarban", "বান্দরবান"], city: "bandarban", zip: "4600" },
  { keywords: ["khagrachhari", "খাগড়াছড়ি", "খাগড়াছড়ি"], city: "khagrachhari", zip: "4400" },

  // Rajshahi Division
  { keywords: ["rajshahi", "রাজশাহী"], city: "rajshahi", zip: "6000" },
  { keywords: ["bogura", "bogra", "বগুড়া", "বগুড়া"], city: "bogura", zip: "5800" },
  { keywords: ["pabna", "পাবনা"], city: "pabna", zip: "6600" },
  { keywords: ["sirajganj", "সিরাজগঞ্জ"], city: "sirajganj", zip: "6700" },
  { keywords: ["naogaon", "নওগাঁ"], city: "naogaon", zip: "6500" },
  { keywords: ["natore", "নাটোর"], city: "natore", zip: "6400" },
  { keywords: ["chapainawabganj", "চাঁপাইনবাবগঞ্জ"], city: "chapainawabganj", zip: "6300" },
  { keywords: ["joypurhat", "জয়পুরহাট", "জয়পুরহাট"], city: "joypurhat", zip: "5900" },

  // Khulna Division
  { keywords: ["khulna", "খুলনা"], city: "khulna", zip: "9000" },
  { keywords: ["jessore", "jashore", "যশোর"], city: "jessore", zip: "7400" },
  { keywords: ["kushtia", "কুষ্টিয়া", "কুষ্টিয়া"], city: "kushtia", zip: "7000" },
  { keywords: ["jhenaidah", "ঝিনাইদহ"], city: "jhenaidah", zip: "7300" },
  { keywords: ["satkhira", "সাতক্ষীরা"], city: "satkhira", zip: "9400" },
  { keywords: ["bagerhat", "বাগেরহাট"], city: "bagerhat", zip: "9300" },
  { keywords: ["chuadanga", "চুয়াডাঙ্গা", "চুয়াডাঙ্গা"], city: "chuadanga", zip: "7200" },
  { keywords: ["magura", "মাগুরা"], city: "magura", zip: "7600" },
  { keywords: ["meherpur", "মেহেরপুর"], city: "meherpur", zip: "7100" },
  { keywords: ["narail", "নড়াইল", "নড়াইল"], city: "narail", zip: "7500" },

  // Barishal Division
  { keywords: ["barisal", "barishal", "বরিশাল"], city: "barisal", zip: "8200" },
  { keywords: ["patuakhali", "পটুয়াখালী", "পটুয়াখালী"], city: "patuakhali", zip: "8600" },
  { keywords: ["bhola", "ভোলা"], city: "bhola", zip: "8300" },
  { keywords: ["pirojpur", "পিরোজপুর"], city: "pirojpur", zip: "8500" },
  { keywords: ["barguna", "বরগুনা"], city: "barguna", zip: "8700" },
  { keywords: ["jhalokati", "ঝালকাঠি"], city: "jhalokati", zip: "8400" },

  // Sylhet Division
  { keywords: ["sylhet", "সিলেট"], city: "sylhet", zip: "3100" },
  { keywords: ["moulvibazar", "মৌলভীবাজার"], city: "moulvibazar", zip: "3200" },
  { keywords: ["habiganj", "হবিগঞ্জ"], city: "habiganj", zip: "3300" },
  { keywords: ["sunamganj", "সুনামগঞ্জ"], city: "sunamganj", zip: "3000" },

  // Rangpur Division
  { keywords: ["rangpur", "রংপুর"], city: "rangpur", zip: "5400" },
  { keywords: ["dinajpur", "দিনাজপুর"], city: "dinajpur", zip: "5200" },
  { keywords: ["kurigram", "কুড়িগ্রাম", "কুড়িগ্রাম"], city: "kurigram", zip: "5600" },
  { keywords: ["gaibandha", "গাইবান্ধা"], city: "gaibandha", zip: "5700" },
  { keywords: ["nilphamari", "নীলফামারী"], city: "nilphamari", zip: "5300" },
  { keywords: ["lalmonirhat", "লালমনিরহাট"], city: "lalmonirhat", zip: "5500" },
  { keywords: ["thakurgaon", "ঠাকুরগাঁও"], city: "thakurgaon", zip: "5100" },
  { keywords: ["panchagarh", "পঞ্চগড়", "পঞ্চগড়"], city: "panchagarh", zip: "5000" },

  // Mymensingh Division
  { keywords: ["mymensingh", "ময়মনসিংহ", "ময়মনসিংহ"], city: "mymensingh", zip: "2200" },
  { keywords: ["jamalpur", "জামালপুর"], city: "jamalpur", zip: "2000" },
  { keywords: ["netrokona", "নেত্রকোণা", "নেত্রকোনা"], city: "netrokona", zip: "2400" },
  { keywords: ["sherpur", "শেরপুর"], city: "sherpur", zip: "2100" },
];

function hashData(value) {
  if (!value) return null;
  const cleaned = String(value).trim().toLowerCase();
  return crypto.createHash("sha256").update(cleaned).digest("hex");
}

function resolveLocation(address) {
  if (!address) return null;
  const lower = String(address).toLowerCase();
  const matched = BD_LOCATIONS.find((loc) =>
    loc.keywords.some((kw) => lower.includes(kw))
  );
  return matched ? { city: matched.city, zip: matched.zip } : null;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { eventName, eventId, eventSourceUrl, customData, userParams = {} } = body;

    if (!eventName) {
      return NextResponse.json({ success: false, message: "Missing eventName" }, { status: 400 });
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "Mozilla/5.0";

    const finalEventId = String(eventId || `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
    const eventTime = Math.floor(Date.now() / 1000);

    const cleanDigits = userParams.phone ? String(userParams.phone).replace(/\D/g, "") : "";
    const normalizedPhone = cleanDigits.startsWith("01") && cleanDigits.length === 11
      ? `88${cleanDigits}`
      : cleanDigits;

    const fallbackVisitorId = userParams.externalId || req.cookies.get("barakah_visitor_id")?.value;
    const externalId = normalizedPhone
      ? hashData(normalizedPhone)
      : (fallbackVisitorId ? hashData(String(fallbackVisitorId)) : hashData(clientIp + userAgent));

    const userData = {
      client_ip_address: clientIp,
      client_user_agent: userAgent,
      country: [hashData("bd")],
      external_id: [externalId],
    };

    if (userParams.name) {
      const cleanName = String(userParams.name)
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
        .trim();
      const parts = cleanName.split(/\s+/).filter(Boolean);
      if (parts[0]) userData.fn = [hashData(parts[0])];
      if (parts.length > 1) {
        userData.ln = [hashData(parts.slice(1).join(" "))];
      }
    }

    if (normalizedPhone) {
      userData.ph = [hashData(normalizedPhone)];
    }

    if (userParams.email) {
      userData.em = [hashData(userParams.email)];
    }

    const loc = resolveLocation(userParams.address || userParams.city);
    if (loc) {
      const cityHash = hashData(loc.city);
      userData.ct = [cityHash];
      userData.st = [cityHash];
      userData.zp = [hashData(loc.zip)];
    }

    const resolvedFbp = userParams.fbp || req.cookies.get("_fbp")?.value;
    const resolvedFbc = userParams.fbc || req.cookies.get("_fbc")?.value;

    if (resolvedFbc && String(resolvedFbc).startsWith("fb.")) userData.fbc = String(resolvedFbc);
    if (resolvedFbp && String(resolvedFbp).startsWith("fb.")) userData.fbp = String(resolvedFbp);

    const eventData = {
      event_name: eventName,
      event_time: eventTime,
      event_id: finalEventId,
      action_source: "website",
      event_source_url: eventSourceUrl || "https://www.sashroyi.shop",
      user_data: userData,
      custom_data: customData || {},
    };

    const payload = { data: [eventData] };
    const activeTestCode = (userParams.testEventCode || process.env.META_TEST_EVENT_CODE || "").trim();
    if (activeTestCode !== "") {
      payload.test_event_code = activeTestCode;
    }

    const referer = req.headers.get("referer") || "";
    const host = req.headers.get("host") || "";
    const isTopDomain = host.includes("skbazar") || host.includes("top.") || referer.includes("skbazar") || referer.includes("top.");
    const domainDefaultPixelId = isTopDomain ? "636343178898356" : DEFAULT_PIXEL_ID;
    const activePixelId = (userParams.pixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || domainDefaultPixelId).trim();
    const activeCapiToken = (userParams.capiAccessToken || process.env.META_CAPI_ACCESS_TOKEN || DEFAULT_CAPI_TOKEN).trim();
    const metaUrl = `https://graph.facebook.com/v19.0/${activePixelId}/events?access_token=${activeCapiToken}`;

    const metaRes = await fetch(metaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const metaResult = await metaRes.json();

    return NextResponse.json({
      success: true,
      metaResult,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
