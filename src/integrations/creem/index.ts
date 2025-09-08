import { Creem } from "creem";

export class CreemClient {
  private client: Creem;
  private config: {
    apiKey: string;
  };

  constructor({
    apiKey,
    env,
  }: {
    apiKey?: string;
    env?: "test" | "production";
  }) {
    if (!apiKey) {
      apiKey = process.env.CREEM_API_KEY;
      if (!apiKey) {
        console.error("Creem initialization failed: CREEM_API_KEY is not set");
        throw new Error("CREEM_API_KEY is not set");
      }
    }

    // Validate API key format
    if (!apiKey.startsWith("creem_")) {
      console.error(`Creem initialization failed: Invalid API key format. Expected format: creem_*`);
      throw new Error("Invalid Creem API key format");
    }

    this.config = {
      apiKey,
    };

    if (!env) {
      env = process.env.CREEM_ENV as "test" | "production" | undefined;
      if (!env) {
        env = process.env.NODE_ENV === "production" ? "production" : "test";
      }
    }

    // Validate environment value
    if (env !== "test" && env !== "production") {
      console.error(`Creem initialization failed: Invalid environment '${env}'. Must be 'test' or 'production'`);
      throw new Error(`Invalid Creem environment: ${env}`);
    }

    const serverURL = env === "production"
      ? "https://api.creem.io"
      : "https://test-api.creem.io";

    console.log(`Initializing Creem client - Environment: ${env}, Server: ${serverURL}`);

    this.client = new Creem({
      serverURL,
    });
  }

  creem() {
    return this.client;
  }

  apiKey() {
    return this.config.apiKey;
  }
}

export function newCreemClient({
  apiKey,
  env,
}: {
  apiKey?: string;
  env?: "test" | "production";
} = {}): CreemClient {
  return new CreemClient({ apiKey, env });
}
