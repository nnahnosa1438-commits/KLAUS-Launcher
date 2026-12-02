import type { User, UserDetails } from "@types";
import { KlausApi } from "../klaus-api";
import { UserNotLoggedInError } from "@shared";
import { logger } from "../logger";
import { db } from "@main/level";
import { levelKeys } from "@main/level/sublevels";
import type { KlausApiAuthContext } from "../klaus-auth-context";

const getCachedUserData = async (
  context: KlausApiAuthContext
): Promise<UserDetails | null> => {
  try {
    const user = await db.get<string, User>(levelKeys.user, {
      valueEncoding: "json",
    });
    if (!KlausApi.isAuthContextCurrent(context) || user?.id !== context.userId)
      return null;
    return {
      ...user,
      username: "",
      bio: "",
      email: null,
      profileVisibility: "PUBLIC",
      souvenirsVisibility: "PRIVATE",
      quirks: { backupsPerGameLimit: 0 },
      subscription: user.subscription
        ? {
            id: user.subscription.id,
            status: user.subscription.status,
            plan: {
              id: user.subscription.plan.id,
              name: user.subscription.plan.name,
            },
            expiresAt: user.subscription.expiresAt,
          }
        : null,
    } as UserDetails;
  } catch {
    if (KlausApi.isAuthContextCurrent(context))
      logger.error("Failed to read user from DB");
    return null;
  }
};

export const getUserData = async (options?: {
  allowCached?: boolean;
  triggerSouvenirSync?: boolean;
}): Promise<UserDetails | null> => {
  const context = KlausApi.getAuthContext();
  if (!context || !KlausApi.isAuthContextCurrent(context)) return null;

  let me: UserDetails;
  try {
    me = await KlausApi.get<UserDetails>("/profile/me", undefined, {
      authContext: context,
    });
  } catch (error) {
    if (
      !KlausApi.isAuthContextCurrent(context) ||
      error instanceof UserNotLoggedInError
    ) {
      return null;
    }
    logger.error("Failed to get logged user");
    if (options?.allowCached === false) return null;
    return getCachedUserData(context);
  }

  if (!KlausApi.isAuthContextCurrent(context) || me.id !== context.userId)
    return null;
  try {
    const cached = await db.get<string, User>(levelKeys.user, {
      valueEncoding: "json",
    });
    if (!KlausApi.isAuthContextCurrent(context)) return null;
    await KlausApi.persistUserCache(
      {
        ...cached,
        id: me.id,
        displayName: me.displayName,
        profileImageUrl: me.profileImageUrl,
        backgroundImageUrl: me.backgroundImageUrl,
        subscription: me.subscription,
      },
      context
    );
  } catch {
    if (!KlausApi.isAuthContextCurrent(context)) return null;
    logger.error("Failed to update user in DB");
  }

  if (!KlausApi.isAuthContextCurrent(context)) return null;
  KlausApi.updateUserSubscription(me.subscription, {
    freshUserId: me.id,
    triggerSouvenirSync: options?.triggerSouvenirSync,
  });
  return me;
};
