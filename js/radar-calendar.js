// Shared by the Radar calendar and the home session clock.
window.RadarCalendar = (() => {
  "use strict";
  const lang = document.documentElement.lang === "en" ? "en" : "ru";
  const t = (ru, en) => lang === "en" ? en : ru;
  const radarPath = t("/radar/", "/en/radar/");
  const metalFragment = (code, before) => before ? code + "-before" : code;
  const metalLink = (code, before) => radarPath + "metals/#" + metalFragment(code, before);
  const macroTitles = {
    cpi: t("CPI · Инфляция", "CPI · Inflation"),
    nfp: t("NFP · Занятость", "NFP · Employment"),
    pce: t("PCE · Индекс цен", "PCE · Price index"),
    ip: t("Промпроизводство США", "US industrial production"),
    pmi: t("PMI Китая", "China PMI"),
  };

  function gasEvent(at) {
    return { at, title: t("Запасы газа EIA · NG", "EIA gas storage · NG"), code: "ng", url: radarPath + "ng-storage/" };
  }

  function macroEvents(feed) {
    const now = Date.now();
    const events = [];
    for (const [code, title] of Object.entries(macroTitles)) {
      const schedule = feed?.calendar?.[code];
      if (!Array.isArray(schedule?.values) || !(now - Date.parse(schedule.checked) <= 7 * 86400000)) continue;
      const at = schedule.values.find(value => Date.parse(value) > now);
      if (at) events.push({ code, title, at, url: metalLink(code, true), reminderUrl: metalLink(code) });
    }
    return events.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  function fedEvents(feed) {
    const events = [];
    if (!Array.isArray(feed?.decisions)) return events;
    for (const decision of feed.decisions) {
      if (!Number.isFinite(Date.parse(decision?.at))) continue;
      const { at, projections } = decision;
      const url = metalLink("fed");
      const title = projections ? t("ФРС · Решение и прогнозы", "Fed decision and projections") : t("Решение ФРС", "Fed decision");
      events.push({ code: "fed", title, at, url });
      events.push({
        code: "press", title: t("Пресс-конференция ФРС", "Fed press conference"), url,
        at: new Date(Date.parse(at) + 30 * 60000).toISOString(),
      });
    }
    return events.filter((event) => Date.parse(event.at) > Date.now()).slice(0, 4);
  }

  function upcoming(calendar, gas, macro, policy) {
    const now = Date.now();
    const events = [...macroEvents(macro), ...fedEvents(policy)];
    let release = Date.parse(gas?.next) > now ? gas.next : null;
    for (const event of calendar) {
      const title = typeof event?.title === "string" ? event.title : event?.title?.[lang];
      const at = event?.at instanceof Date ? event.at.toISOString() : event?.at;
      if (!title || !(Date.parse(at) > now)) continue;
      if (/EIA.*(газ|gas)|(газ|gas).*EIA|^Gas storage$|^Запасы газа$/i.test(title)) {
        release = release || at;
      } else {
        events.push({ at, title, code: "calendar", url: radarPath });
      }
    }
    if (release) events.push(gasEvent(release));
    const unique = new Map();
    for (const event of events) {
      const key = Date.parse(event.at) + ":" + event.title;
      if (!unique.has(key)) unique.set(key, event);
    }
    return [...unique.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  return { macroTitles, metalFragment, metalLink, gasEvent, macroEvents, fedEvents, upcoming };
})();
