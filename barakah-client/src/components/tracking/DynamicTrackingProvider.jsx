"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackMetaEvent, getDomainDefaultPixelId } from "@/lib/metaTracking";

export default function DynamicTrackingProvider() {
  const pathname = usePathname();
  const baseUrl = typeof window !== "undefined" && (window.location.hostname.includes("skbazar") || window.location.hostname.includes("top.")) ? "https://topskbazar-api.onrender.com" : (process.env.NEXT_PUBLIC_API_URL || "https://sashroyi-api.onrender.com");
  const initializedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let executed = false;
    const defaultPixelId = getDomainDefaultPixelId();

    const initFallback = () => {
      if (initializedRef.current) return;
      const targetFbPixelId = defaultPixelId;
      window.__metaPixelId = targetFbPixelId;
      window.__metaPixelDisabled = false;
      if (!window.fbq) {
        !(function (f, b, e, v, n, t, s) {
          if (f.fbq) return;
          n = f.fbq = function () {
            n.callMethod
              ? n.callMethod.apply(n, arguments)
              : n.queue.push(arguments);
          };
          if (!f._fbq) f._fbq = n;
          n.push = n;
          n.loaded = !0;
          n.version = "2.0";
          n.queue = [];
          t = b.createElement(e);
          t.async = !0;
          t.src = v;
          s = b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t, s);
        })(
          window,
          document,
          "script",
          "https://connect.facebook.net/en_US/fbevents.js"
        );
      }
      if (typeof window.fbq === "function") {
        window.fbq("set", "autoConfig", "false", targetFbPixelId);
        window.fbq.disablePushState = true;
      }
      if (!initializedRef.current) {
        initializedRef.current = true;
        trackMetaEvent("PageView", {
          page_path: window.location.pathname,
          page_title: typeof document !== "undefined" ? document.title : "",
        });
      }
    };

    const runTracking = () => {
      if (executed) return;
      executed = true;

      // Fetch tracking config from API during idle time
      fetch(`${baseUrl}/api/tracking/public`)
        .then((res) => {
          if (!res.ok) throw new Error("Status " + res.status);
          return res.json();
        })
        .then((res) => {
          if (res.success && res.data) {
            const { gtm, facebook, tiktok } = res.data;

            // 1. Google Tag Manager (GTM)
            if (gtm?.isEnabled && gtm?.containerId && !window._gtm_loaded) {
              window._gtm_loaded = true;
              (function (w, d, s, l, i) {
                w[l] = w[l] || [];
                w[l].push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
                var f = d.getElementsByTagName(s)[0],
                  j = d.createElement(s),
                  dl = l != "dataLayer" ? "&l=" + l : "";
                j.async = true;
                j.src = "https://www.googletagmanager.com/gtm.js?id=" + i + dl;
                f.parentNode.insertBefore(j, f);
              })(window, document, "script", "dataLayer", gtm.containerId);
            }

            // 2. Facebook Pixel (Meta)
            const targetFbPixelId = (facebook?.isEnabled && facebook?.pixelId) ? facebook.pixelId : defaultPixelId;
            window.__metaPixelId = targetFbPixelId;
            window.__metaCapiAccessToken = facebook?.capiAccessToken || "";
            window.__metaTestEventCode = facebook?.testEventCode || "";
            window.__metaPixelDisabled = facebook?.isEnabled === false;
            if (!window.fbq) {
              !(function (f, b, e, v, n, t, s) {
                if (f.fbq) return;
                n = f.fbq = function () {
                  n.callMethod
                    ? n.callMethod.apply(n, arguments)
                    : n.queue.push(arguments);
                };
                if (!f._fbq) f._fbq = n;
                n.push = n;
                n.loaded = !0;
                n.version = "2.0";
                n.queue = [];
                t = b.createElement(e);
                t.async = !0;
                t.src = v;
                s = b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t, s);
              })(
                window,
                document,
                "script",
                "https://connect.facebook.net/en_US/fbevents.js"
              );
            }
            if (!window.__metaPixelDisabled && typeof window.fbq === "function") {
              window.fbq("set", "autoConfig", "false", targetFbPixelId);
              window.fbq.disablePushState = true;
            }

            if (!initializedRef.current) {
              initializedRef.current = true;
              trackMetaEvent("PageView", {
                page_path: window.location.pathname,
                page_title: typeof document !== "undefined" ? document.title : "",
              });
            }

            // 3. TikTok Pixel
            if (tiktok?.isEnabled && tiktok?.pixelId && !window.ttq) {
              !(function (w, d, t) {
                w.TiktokAnalyticsObject = t;
                var ttq = (w[t] = w[t] || []);
                (ttq.methods = [
                  "page",
                  "track",
                  "identify",
                  "instances",
                  "debug",
                  "on",
                  "off",
                  "once",
                  "ready",
                  "alias",
                  "group",
                  "enableCookie",
                  "disableCookie",
                ]),
                  (ttq.setAndDefer = function (t, e) {
                    t[e] = function () {
                      t.push([e].concat(Array.prototype.slice.call(arguments, 0)));
                    };
                  });
                for (var i = 0; i < ttq.methods.length; i++)
                  ttq.setAndDefer(ttq, ttq.methods[i]);
                (ttq.instance = function (t) {
                  for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++)
                    ttq.setAndDefer(e, ttq.methods[n]);
                  return e;
                }),
                  (ttq.load = function (e, n) {
                    var i = "https://analytics.tiktok.com/i18n/pixel/events.js";
                    (ttq._i = ttq._i || {}),
                      (ttq._i[e] = []),
                      (ttq._i[e]._u = i),
                      (ttq._t = ttq._t || {}),
                      (ttq._t[e] = +new Date()),
                      (ttq._o = ttq._o || {}),
                      (ttq._o[e] = n || {});
                    var o = document.createElement("script");
                    (o.type = "text/javascript"),
                      (o.async = !0),
                      (o.src = i + "?sdkid=" + e + "&lib=" + t);
                    var a = document.getElementsByTagName("script")[0];
                    a.parentNode.insertBefore(o, a);
                  });
                ttq.load(tiktok.pixelId);
                ttq.page();
              })(window, document, "ttq");
            }
          } else {
            initFallback();
          }
        })
        .catch((err) => {
          console.warn("Tracking config fetch error, activating offline fallback:", err.message);
          initFallback();
        });
    };

    const triggerEvents = ["pointerdown", "touchstart", "scroll", "keydown", "click", "mousemove", "wheel"];
    const onUserInteraction = () => {
      runTracking();
      triggerEvents.forEach((evt) => window.removeEventListener(evt, onUserInteraction));
    };

    triggerEvents.forEach((evt) =>
      window.addEventListener(evt, onUserInteraction, { once: true, passive: true })
    );

    // Fallback: load after main thread is calm if user does not immediately interact (1.2s)
    const timer = setTimeout(runTracking, 1200);

    // Safety watchdog: ensure tracking is ALWAYS initialized within 2.5s even if backend hangs
    const safetyTimer = setTimeout(initFallback, 2500);

    return () => {
      triggerEvents.forEach((evt) => window.removeEventListener(evt, onUserInteraction));
      clearTimeout(timer);
      clearTimeout(safetyTimer);
    };
  }, [baseUrl]);

  // Track PageView on route navigation (Browser + Server CAPI)
  useEffect(() => {
    if (typeof window !== "undefined" && initializedRef.current) {
      trackMetaEvent("PageView", {
        page_path: pathname,
        page_title: typeof document !== "undefined" ? document.title : "",
      });
    }
  }, [pathname]);

  // Track EngagedVisitor once per session after 45 seconds of active browsing
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sessionKey = "barakah_engaged_visitor_tracked";
    if (sessionStorage.getItem(sessionKey)) return;

    const timer = setTimeout(() => {
      sessionStorage.setItem(sessionKey, "true");
      trackMetaEvent("EngagedVisitor", {
        time_spent_seconds: 45,
        engagement_level: "high",
        current_page: window.location.pathname,
      });
    }, 45000);

    return () => clearTimeout(timer);
  }, []);

  return null;
}
