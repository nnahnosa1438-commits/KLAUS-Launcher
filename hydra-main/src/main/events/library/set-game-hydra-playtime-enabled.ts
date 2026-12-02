import { levelKeys } from "@main/level";
import { updateGameRecord } from "@main/services/game-record-updater";
import { enableKlausPlaytimeForRunningSession } from "@main/services/game-running-state";
import type { GameShop } from "@types";

import { registerEvent } from "../register-event";

const setGameKlausPlaytimeEnabled = async (
  _event: Electron.IpcMainInvokeEvent,
  shop: GameShop,
  objectId: string,
  enabled: boolean
) => {
  const gameKey = levelKeys.game(shop, objectId);
  await updateGameRecord(gameKey, {
    enableHydraPlaytimeTracking: enabled,
  });

  if (enabled) {
    enableKlausPlaytimeForRunningSession(gameKey);
  }
};

registerEvent("setGameKlausPlaytimeEnabled", setGameKlausPlaytimeEnabled);
