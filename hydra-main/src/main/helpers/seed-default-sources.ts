import { downloadSourcesSublevel } from "@main/level";
import { logger } from "@main/services";

const DEFAULT_SOURCES = [
  { id: "klaus-default-01", name: "🎮 FitGirl Repacks",  url: "https://hydralinks.cloud/sources/fitgirl.json"  },
  { id: "klaus-default-02", name: "🎮 DODI Repacks",     url: "https://hydralinks.cloud/sources/dodi.json"     },
  { id: "klaus-default-03", name: "🎮 Online-Fix",       url: "https://hydralinks.cloud/sources/onlinefix.json"},
  { id: "klaus-default-04", name: "🎮 Xatab Repacks",    url: "https://hydralinks.cloud/sources/xatab.json"   },
  { id: "klaus-default-05", name: "🎮 SteamRip",         url: "https://hydralinks.cloud/sources/steamrip.json"},
  { id: "klaus-default-06", name: "🎮 GOG Games",        url: "https://hydralinks.cloud/sources/gog.json"     },
  { id: "klaus-default-07", name: "🎮 KaOsKrew",         url: "https://hydralinks.cloud/sources/kaoskrew.json"},
];

export const seedDefaultSources = async () => {
  try {
    const existingKeys = await downloadSourcesSublevel.keys().all();
    if (existingKeys.length > 0) {
      logger.info("[KLAUS] Download sources already seeded, skipping.");
      return;
    }

    logger.info("[KLAUS] Seeding default download sources...");
    for (const source of DEFAULT_SOURCES) {
      await downloadSourcesSublevel.put(source.id, {
        ...source,
        isCustomSource: true,
        createdAt: new Date().toISOString(),
      });
    }

    logger.info(`[KLAUS] Seeded ${DEFAULT_SOURCES.length} default download sources.`);
  } catch (err) {
    logger.error("[KLAUS] Failed to seed default sources:", err);
  }
};
