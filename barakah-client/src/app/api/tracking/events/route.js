import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  normalizePhoneForMeta,
  normalizeNamePartsForMeta,
  normalizeCityOrStateForMeta,
  resolveLocation,
} from "@/lib/metaNormalization";

const DEFAULT_PIXEL_ID = "3090216584507410";
const DEFAULT_CAPI_TOKEN = "EAAN1ofCq9NUBSaUTZAgzfG4XJoOGP2xh2iZC3Q3Km7KyRxY24srJG6ZAb7ZAviKpQJC210vGGeZBWwCqZC0DUQfqhZBL1BzG7GSrZCHu9Xk0rRJoD1mV9eUwZAxP3tbuUOovVm2PiSCM824SVZBQGoZAlJJk6A2q3sKZBSFRsKx5viyISgFPyL0MaQNo4cTmE0ku5jyTfwZDZD";

function hashData(value) {
  if (!value) return null;
  const cleaned = String(value).trim().toLowerCase();
  return crypto.createHash("sha256").update(cleaned).digest("hex");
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

    const normalizedPhone = normalizePhoneForMeta(userParams.phone);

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
      const { fn, ln } = normalizeNamePartsForMeta(userParams.name);
      if (fn) userData.fn = [hashData(fn)];
      if (ln) userData.ln = [hashData(ln)];
    }

    if (normalizedPhone) {
      userData.ph = [hashData(normalizedPhone)];
    }

    if (userParams.email) {
      userData.em = [hashData(userParams.email)];
    }

    const loc = resolveLocation(userParams.address || userParams.city);
    if (loc) {
      const ct = normalizeCityOrStateForMeta(loc.city);
      const st = normalizeCityOrStateForMeta(loc.state);
      if (ct) userData.ct = [hashData(ct)];
      if (st) userData.st = [hashData(st)];
      if (loc.zip) userData.zp = [hashData(String(loc.zip).trim())];
    }

    const resolvedFbp = userParams.fbp || req.cookies.get("_fbp")?.value;
    const resolvedFbc = userParams.fbc || req.cookies.get("_fbc")?.value;

    if (resolvedFbc && String(resolvedFbc).startsWith("fb.")) userData.fbc = String(resolvedFbc);
    if (resolvedFbp && String(resolvedFbp).startsWith("fb.")) userData.fbp = String(resolvedFbp);

    const { eventId: _ignoredEventId, ...cleanCustomData } = customData || {};

    const eventData = {
      event_name: eventName,
      event_time: eventTime,
      event_id: finalEventId,
      action_source: "website",
      event_source_url: eventSourceUrl || "https://www.sashroyi.shop",
      user_data: userData,
      custom_data: cleanCustomData,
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
