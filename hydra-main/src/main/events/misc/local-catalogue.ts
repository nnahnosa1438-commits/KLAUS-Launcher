// Local catalogue fallback — shown when remote API is unreachable or returns empty
// All images served from Steam CDN (always reachable)

const steamCover = (id: number) =>
  `https://cdn.akamai.steamstatic.com/steam/apps/${id}/library_600x900_2x.jpg`;
const steamHero = (id: number) =>
  `https://cdn.akamai.steamstatic.com/steam/apps/${id}/library_hero.jpg`;
const steamIcon = (id: number) =>
  `https://cdn.akamai.steamstatic.com/steam/apps/${id}/header.jpg`;

const g = (objectId: string, title: string, appId: number) => ({
  objectId,
  shop: "steam" as const,
  title,
  coverImageUrl: steamCover(appId),
  libraryHeroImageUrl: steamHero(appId),
  libraryImageUrl: steamHero(appId),
  iconUrl: steamIcon(appId),
  downloadSources: [],
  repacks: [],
});

const HOT_GAMES = [
  g("1091500",  "Cyberpunk 2077",                  1091500),
  g("1174180",  "Red Dead Redemption 2",            1174180),
  g("292030",   "The Witcher 3: Wild Hunt",         292030),
  g("1245620",  "Elden Ring",                       1245620),
  g("1203220",  "Death Stranding",                  1203220),
  g("2050650",  "Resident Evil 4",                  2050650),
  g("1817070",  "Marvel's Spider-Man Remastered",   1817070),
  g("1888930",  "God of War",                       1888930),
  g("2322010",  "Palworld",                         2322010),
  g("1151640",  "Fallout 4",                        1151640),
  g("1086940",  "Baldur's Gate 3",                  1086940),
  g("1716740",  "Ghost of Tsushima",                1716740),
];

const WEEKLY_GAMES = [
  g("1174180",  "Red Dead Redemption 2",            1174180),
  g("1091500",  "Cyberpunk 2077",                   1091500),
  g("252490",   "Rust",                             252490),
  g("1240440",  "Halo Infinite",                    1240440),
  g("1222670",  "The Last of Us Part I",            1222670),
  g("1551360",  "Forza Horizon 5",                  1551360),
  g("1446780",  "Monster Hunter Rise",              1446780),
  g("570940",   "DARK SOULS: REMASTERED",           570940),
  g("1382330",  "DOOM Eternal",                     1382330),
  g("2707930",  "Lies of P",                        2707930),
  g("1659420",  "DAVE THE DIVER",                   1659420),
  g("1811260",  "EA SPORTS FC 25",                  1811260),
];

const ACHIEVEMENTS_GAMES = [
  g("1086940",  "Baldur's Gate 3",                  1086940),
  g("1245620",  "Elden Ring",                       1245620),
  g("292030",   "The Witcher 3: Wild Hunt",         292030),
  g("1091500",  "Cyberpunk 2077",                   1091500),
  g("1888930",  "God of War",                       1888930),
  g("1817070",  "Marvel's Spider-Man Remastered",   1817070),
  g("1551360",  "Forza Horizon 5",                  1551360),
  g("1716740",  "Ghost of Tsushima",                1716740),
  g("2050650",  "Resident Evil 4",                  2050650),
  g("1203220",  "Death Stranding",                  1203220),
  g("1222670",  "The Last of Us Part I",            1222670),
  g("2322010",  "Palworld",                         2322010),
];

export const LOCAL_CATALOGUE: Record<string, typeof HOT_GAMES> = {
  hot: HOT_GAMES,
  weekly: WEEKLY_GAMES,
  achievements: ACHIEVEMENTS_GAMES,
};
