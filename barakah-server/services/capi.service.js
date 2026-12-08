/**
 * ============================================================================
 * FILE: capi.service.js
 * VERSION: v1.0.0
 * ----------------------------------------------------------------------------
 * USER REQUIREMENT:
 * Server-side tracking (CAPI) for Facebook (Meta) and TikTok with live hosting,
 * test event code support, event deduplication, and secure token dispatch.
 *
 * IMPLEMENTATION DETAILS:
 * - SHA-256 hashing for customer phone and email adhering to Meta/TikTok standards.
 * - Handles client IP, user-agent, fbclid, ttclid, fbp, fbc cookies.
 * - Deduplication via unique event_id matching client-side order ID.
 * - Non-blocking async execution ensuring zero delay to checkout flow.
 * - Backward compatibility: Silent failover on invalid tokens without crashing.
 * ============================================================================
 */

const crypto = require("crypto");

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

function normalizePhoneDigits(phone) {
  if (!phone) return "";
  let digits = String(phone).replace(/\D/g, "");
  if (digits.startsWith("01") && digits.length === 11) {
    digits = "88" + digits;
  }
  return digits;
}

function resolveLocation(address) {
  if (!address) return null;
  const lower = String(address).toLowerCase();
  const matched = BD_LOCATIONS.find((loc) =>
    loc.keywords.some((kw) => lower.includes(kw))
  );
  return matched ? { city: matched.city, zip: matched.zip } : null;
}

function resolveClientIp(rawIp) {
  if (!rawIp) return "127.0.0.1";
  return String(rawIp).split(",")[0].trim() || "127.0.0.1";
}

async function sendMetaCapiPurchase({ order, metaConfig, clientIp, userAgent }) {
  try {
    const isTopDomain = Boolean(
      (order.eventSourceUrl && (order.eventSourceUrl.includes("skbazar") || order.eventSourceUrl.includes("top."))) ||
      (order.domain && (order.domain.includes("skbazar") || order.domain.includes("top.")))
    );
    const domainDefaultPixel = isTopDomain ? "636343178898356" : DEFAULT_PIXEL_ID;
    const pixelId = (metaConfig?.pixelId || process.env.META_PIXEL_ID || domainDefaultPixel || "").trim();
    const capiAccessToken = (metaConfig?.capiAccessToken || process.env.META_CAPI_ACCESS_TOKEN || DEFAULT_CAPI_TOKEN || "").trim();

    if (!pixelId || !capiAccessToken) {
      return { skipped: true, reason: "Missing Pixel ID or CAPI Access Token" };
    }

    const eventId = String(order._id || order.orderId || `order_${Date.now()}`);
    const eventTime = Math.floor(Date.now() / 1000);

    const cleanName = String(order.customerName || "")
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
      .trim();
    const nameParts = cleanName.split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ") || "";

    const normalizedPhone = normalizePhoneDigits(order.phone);
    const externalId = normalizedPhone ? hashData(normalizedPhone) : null;

    const userData = {
      client_ip_address: resolveClientIp(clientIp),
      client_user_agent: userAgent || "Mozilla/5.0",
      country: [hashData("bd")],
    };

    if (externalId) userData.external_id = [externalId];
    if (normalizedPhone) userData.ph = [hashData(normalizedPhone)];
    if (order.email) userData.em = [hashData(order.email)];
    if (firstName) userData.fn = [hashData(firstName)];
    if (lastName) userData.ln = [hashData(lastName)];

    const loc = resolveLocation(order.address);
    if (loc) {
      const cityHash = hashData(loc.city);
      userData.ct = [cityHash];
      userData.st = [cityHash];
      userData.zp = [hashData(loc.zip)];
    }

    const resolvedFbc = order.fbc || (order.fbclid ? `fb.1.${Date.now()}.${order.fbclid}` : "");
    if (resolvedFbc && String(resolvedFbc).startsWith("fb.")) userData.fbc = String(resolvedFbc);
    if (order.fbp && String(order.fbp).startsWith("fb.")) userData.fbp = String(order.fbp);

    const contents = (order.items || []).map((item) => ({
      id: String(
        item.selectedVariationId
          ? `${item.productId || item._id}_${item.selectedVariationId}`
          : (item.productId || item._id || "")
      ),
      title: item.variationTitle ? `${item.name} (${item.variationTitle})` : (item.name || ""),
      quantity: Number(item.quantity || 1),
      item_price: Number(item.price || 0),
    }));

    const eventData = {
      event_name: "Purchase",
      event_time: eventTime,
      event_id: eventId,
      action_source: "website",
      event_source_url: order.eventSourceUrl || "https://sashroyi.shop/checkout",
      user_data: userData,
      custom_data: {
        currency: "BDT",
        value: Number(order.total || 0),
        content_type: "product",
        content_ids: contents.map((c) => c.id),
        contents: contents,
        order_id: eventId,
        num_items: (order.items || []).reduce((acc, i) => acc + (Number(i.quantity) || 1), 0),
      },
    };

    const payload = { data: [eventData] };
    const activeTestCode = (order.testEventCode || metaConfig?.testEventCode || "").trim();
    if (activeTestCode !== "") {
      payload.test_event_code = activeTestCode;
    }

    const url = `https://graph.facebook.com/v19.0/${pixelId.trim()}/events?access_token=${capiAccessToken.trim()}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log("[META CAPI RESPONSE]:", JSON.stringify(result));
    return result;
  } catch (error) {
    console.error("[META CAPI ERROR]:", error.message);
    return { error: error.message };
  }
}

async function sendMetaCapiGenericEvent({ eventName, eventId, eventSourceUrl, customData, userParams = {}, metaConfig, clientIp, userAgent }) {
  try {
    const pixelId = (metaConfig?.pixelId || process.env.META_PIXEL_ID || DEFAULT_PIXEL_ID || "").trim();
    const capiAccessToken = (metaConfig?.capiAccessToken || process.env.META_CAPI_ACCESS_TOKEN || DEFAULT_CAPI_TOKEN || "").trim();

    if (!pixelId || !capiAccessToken) {
      return { skipped: true, reason: "Missing Pixel ID or CAPI Access Token" };
    }

    const finalEventId = String(eventId || `evt_${Date.now()}_${Math.floor(Math.random() * 1000)}`);
    const eventTime = Math.floor(Date.now() / 1000);

    const userData = {
      client_ip_address: resolveClientIp(clientIp),
      client_user_agent: userAgent || "Mozilla/5.0",
      country: [hashData("bd")],
    };

    if (userParams.name) {
      const cleanName = String(userParams.name)
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "")
        .trim();
      const nameParts = cleanName.split(/\s+/).filter(Boolean);
      if (nameParts[0]) userData.fn = [hashData(nameParts[0])];
      if (nameParts.length > 1) {
        userData.ln = [hashData(nameParts.slice(1).join(" "))];
      }
    }

    const normalizedPhone = normalizePhoneDigits(userParams.phone);
    if (normalizedPhone) {
      userData.ph = [hashData(normalizedPhone)];
      userData.external_id = [hashData(normalizedPhone)];
    } else if (userParams.externalId) {
      userData.external_id = [hashData(String(userParams.externalId))];
    }

    if (userParams.email) userData.em = [hashData(userParams.email)];
    const loc = resolveLocation(userParams.address || userParams.city);
    if (loc) {
      const cityHash = hashData(loc.city);
      userData.ct = [cityHash];
      userData.st = [cityHash];
      userData.zp = [hashData(loc.zip)];
    }

    if (userParams.fbc && String(userParams.fbc).startsWith("fb.")) userData.fbc = String(userParams.fbc);
    if (userParams.fbp && String(userParams.fbp).startsWith("fb.")) userData.fbp = String(userParams.fbp);

    const eventData = {
      event_name: eventName,
      event_time: eventTime,
      event_id: finalEventId,
      action_source: "website",
      event_source_url: eventSourceUrl || "https://sashroyi.shop",
      user_data: userData,
      custom_data: customData || {},
    };

    const payload = { data: [eventData] };
    const activeTestCode = (userParams.testEventCode || metaConfig?.testEventCode || "").trim();
    if (activeTestCode !== "") {
      payload.test_event_code = activeTestCode;
    }

    const url = `https://graph.facebook.com/v19.0/${pixelId.trim()}/events?access_token=${capiAccessToken.trim()}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return await response.json();
  } catch (error) {
    console.error(`[META CAPI ${eventName} ERROR]:`, error.message);
    return { error: error.message };
  }
}

async function sendTikTokEventsApiPurchase({ order, tiktokConfig, clientIp, userAgent }) {
  try {
    if (!tiktokConfig || !tiktokConfig.isEnabled || !tiktokConfig.isCapiEnabled) {
      return { skipped: true, reason: "TikTok Events API is not enabled" };
    }

    const { pixelId, accessToken, testEventCode } = tiktokConfig;

    if (!pixelId || !accessToken) {
      return { skipped: true, reason: "Missing TikTok Pixel ID or Access Token" };
    }

    const eventId = String(order._id || order.orderId || `order_${Date.now()}`);
    const eventTime = new Date().toISOString();

    const userObj = {
      ip: clientIp || "127.0.0.1",
      user_agent: userAgent || "Mozilla/5.0",
    };

    if (order.phone) {
      let digits = String(order.phone).replace(/\D/g, "");
      if (digits.startsWith("01") && digits.length === 11) digits = "88" + digits;
      userObj.phone_number = hashData(digits);
      userObj.external_id = hashData(digits);
    }
    if (order.email) userObj.email = hashData(order.email);
    if (order.ttclid) userObj.ttclid = order.ttclid;

    const contents = (order.items || []).map((item) => ({
      content_id: String(item.productId || item._id || ""),
      content_type: "product",
      content_name: item.name || "",
      quantity: Number(item.quantity || 1),
      price: Number(item.price || 0),
    }));

    const eventData = {
      event: "CompletePayment",
      event_id: eventId,
      timestamp: eventTime,
      user: userObj,
      properties: {
        currency: "BDT",
        value: Number(order.total || 0),
        contents: contents,
      },
    };

    const payload = {
      pixel_code: pixelId.trim(),
      event: eventData.event,
      event_id: eventData.event_id,
      timestamp: eventData.timestamp,
      user: eventData.user,
      properties: eventData.properties,
    };

    if (testEventCode && testEventCode.trim() !== "") {
      payload.test_event_code = testEventCode.trim();
    }

    const url = "https://business-api.tiktok.com/open_api/v1.3/event/track/";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": accessToken.trim(),
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log("[TIKTOK EVENTS API RESPONSE]:", JSON.stringify(result));
    return result;
  } catch (error) {
    console.error("[TIKTOK EVENTS API ERROR]:", error.message);
    return { error: error.message };
  }
}

module.exports = {
  sendMetaCapiPurchase,
  sendMetaCapiGenericEvent,
  sendTikTokEventsApiPurchase,
};
