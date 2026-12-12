import { serverUrl } from "./server-url";

export const SERVER_URL = serverUrl(window.location, import.meta.env.DEV);
