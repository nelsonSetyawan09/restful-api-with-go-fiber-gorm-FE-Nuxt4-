import type { FetchRequest } from "ofetch";

type ApiFetch = <T = unknown>(
  request: FetchRequest,
  options?: Record<string, any>,
) => Promise<T>;

declare module "#app" {
  interface NuxtApp {
    $api: ApiFetch;
  }
}

declare module "vue" {
  interface ComponentCustomProperties {
    $api: ApiFetch;
  }
}

export {};
