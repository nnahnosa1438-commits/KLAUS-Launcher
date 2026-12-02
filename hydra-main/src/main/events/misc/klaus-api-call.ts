import { registerEvent } from "../register-event";
import { KlausApi } from "@main/services";
import { logger } from "@main/services";
import { LOCAL_CATALOGUE } from "./local-catalogue";

interface KlausApiCallPayload {
  method:
    | "get"
    | "getResponse"
    | "post"
    | "postResponse"
    | "put"
    | "patch"
    | "delete";
  url: string;
  data?: unknown;
  params?: unknown;
  options?: {
    needsAuth?: boolean;
    needsSubscription?: boolean;
    ifModifiedSince?: Date;
    acceptedStatuses?: number[];
    timeout?: number;
  };
}

/** Extract the catalogue category slug from a /catalogue/xxx URL. */
const getCatalogueCategory = (url: string): string | null => {
  const match = url.match(/^\/catalogue\/([^/?]+)/i);
  return match ? match[1].toLowerCase() : null;
};

const klausApiCall = async (
  _event: Electron.IpcMainInvokeEvent,
  payload: KlausApiCallPayload
) => {
  const { method, url, data, params, options } = payload;
  const klausApiOptions = {
    ...options,
    validateStatus: options?.acceptedStatuses
      ? (status: number) =>
          status !== 401 &&
          (options.acceptedStatuses?.includes(status) ?? false)
      : undefined,
  };

  const getErrorMessage = (error: unknown): string | null => {
    if (typeof error === "object" && error !== null) {
      const response = (
        error as { response?: { data?: { message?: unknown } } }
      ).response;
      const responseMessage = response?.data?.message;

      if (typeof responseMessage === "string") {
        return responseMessage;
      }
    }

    if (error instanceof Error && error.message) {
      return error.message;
    }

    return null;
  };

  try {
    let request: Promise<unknown>;

    switch (method) {
      case "get":
        request = KlausApi.get(url, params, klausApiOptions);
        break;
      case "getResponse":
        request = KlausApi.getResponse(url, params, klausApiOptions).then(
          ({ status, data }) => ({ status, data })
        );
        break;
      case "post":
        request = KlausApi.post(url, data, klausApiOptions);
        break;
      case "postResponse":
        request = KlausApi.postResponse(url, data, klausApiOptions);
        break;
      case "put":
        request = KlausApi.put(url, data, klausApiOptions);
        break;
      case "patch":
        request = KlausApi.patch(url, data, klausApiOptions);
        break;
      case "delete":
        request = KlausApi.delete(url, klausApiOptions);
        break;
      default:
        throw new Error(`Unsupported HTTP method: ${method}`);
    }

    const result = await request;

    /* ── Catalogue guard: never return an empty array for /catalogue/* ── */
    if (method === "get") {
      const category = getCatalogueCategory(url);
      if (category !== null) {
        const arr = Array.isArray(result) ? result : [];
        if (arr.length === 0) {
          const fallback = LOCAL_CATALOGUE[category] ?? LOCAL_CATALOGUE["hot"];
          logger.info(
            `[KLAUS] Remote catalogue/${category} returned empty — using local fallback (${fallback.length} games)`
          );
          return fallback;
        }
      }
    }

    return result;
  } catch (error) {
    /* ── Catalogue fallback: serve local games if remote API is unreachable ── */
    if (method === "get") {
      const category = getCatalogueCategory(url);
      if (category !== null) {
        const fallback = LOCAL_CATALOGUE[category] ?? LOCAL_CATALOGUE["hot"];
        logger.warn(
          `[KLAUS] Remote catalogue/${category} failed — serving local fallback (${fallback.length} games)`
        );
        return fallback;
      }
    }

    const errorMessage = getErrorMessage(error);
    throw new Error(errorMessage ?? "klaus-api-call-failed");
  }
};

registerEvent("klausApiCall", klausApiCall);
