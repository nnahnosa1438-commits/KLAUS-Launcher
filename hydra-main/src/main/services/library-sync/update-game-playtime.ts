import {
  gameRequestQueue,
  HYDRA_GAME_REQUEST_TIMEOUT_MS,
} from "./game-request-queue";
import type { Game } from "@types";
import { KlausApi } from "../klaus-api";
import { gamesSublevel, levelKeys } from "@main/level";
import {
  libraryWriteQueue,
  withHydraClaim,
  getHydraPlaytimeRevision,
} from "./library-write-queue";

export const trackGamePlaytime = async (
  game: Game,
  deltaInMillis: number,
  lastTimePlayed: Date
) => {
  if (game.shop === "custom") return;
  const context = KlausApi.getAuthContext();
  const key = levelKeys.game(game.shop, game.objectId);
  const current = () =>
    context
      ? KlausApi.isAuthContextCurrent(context)
      : KlausApi.getAuthContext() === null;
  const revision = getHydraPlaytimeRevision(key);
  const task = () =>
    gameRequestQueue.run(
      [key],
      async () => {
        if (getHydraPlaytimeRevision(key) !== revision) return;
        if (deltaInMillis >= 1000)
          await libraryWriteQueue.run(async () => {
            const latest = await gamesSublevel.get(key);
            if (latest)
              await gamesSublevel.put(key, { ...latest, source: "hydra" });
          }, current);
        return KlausApi.put(
          `/profile/games/${game.shop}/${encodeURIComponent(game.objectId)}`,
          {
            playTimeDeltaInSeconds: Math.trunc(deltaInMillis / 1000),
            lastTimePlayed,
          },
          {
            ...(context ? { authContext: context } : {}),
            timeout: HYDRA_GAME_REQUEST_TIMEOUT_MS,
          }
        );
      },
      current
    );
  return deltaInMillis >= 1000 ? withHydraClaim(key, task) : task();
};
