/**
 * Creem Configuration Debug and Validation Utilities
 */

interface CreemConfigStatus {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  config: {
    payProvider?: string;
    creemEnv?: string;
    creemApiKey?: string;
    creemWebhookSecret?: string;
    creemProducts?: string;
  };
}

/**
 * Validates all Creem environment variables
 */
export function validateCreemConfig(): CreemConfigStatus {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const config = {
    payProvider: process.env.PAY_PROVIDER,
    creemEnv: process.env.CREEM_ENV,
    creemApiKey: process.env.CREEM_API_KEY,
    creemWebhookSecret: process.env.CREEM_WEBHOOK_SECRET,
    creemProducts: process.env.CREEM_PRODUCTS,
  };

  // Check PAY_PROVIDER
  if (config.payProvider !== "creem" && config.payProvider !== "stripe") {
    warnings.push(`PAY_PROVIDER is '${config.payProvider}', expected 'creem' or 'stripe'`);
  }

  // Check CREEM_ENV
  if (!config.creemEnv) {
    errors.push("CREEM_ENV is not set");
  } else if (config.creemEnv !== "test" && config.creemEnv !== "production") {
    errors.push(`CREEM_ENV is '${config.creemEnv}', must be 'test' or 'production'`);
  }

  // Check CREEM_API_KEY
  if (!config.creemApiKey) {
    errors.push("CREEM_API_KEY is not set");
  } else if (!config.creemApiKey.startsWith("creem_")) {
    errors.push("CREEM_API_KEY has invalid format (should start with 'creem_')");
  }

  // Check CREEM_WEBHOOK_SECRET
  if (!config.creemWebhookSecret) {
    errors.push("CREEM_WEBHOOK_SECRET is not set");
  } else if (!config.creemWebhookSecret.startsWith("whsec_")) {
    warnings.push("CREEM_WEBHOOK_SECRET doesn't start with 'whsec_' (may be valid but unusual)");
  }

  // Check CREEM_PRODUCTS
  if (!config.creemProducts) {
    errors.push("CREEM_PRODUCTS is not set");
  } else {
    try {
      const products = JSON.parse(config.creemProducts);
      if (typeof products !== "object" || products === null) {
        errors.push("CREEM_PRODUCTS is not a valid JSON object");
      } else {
        const productCount = Object.keys(products).length;
        if (productCount === 0) {
          warnings.push("CREEM_PRODUCTS is empty");
        } else {
          console.log(`Found ${productCount} product mappings in CREEM_PRODUCTS`);
        }
      }
    } catch (e) {
      errors.push("CREEM_PRODUCTS is not valid JSON");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    config,
  };
}

/**
 * Prints a detailed configuration report
 */
export function printCreemConfigReport(): void {
  const status = validateCreemConfig();
  
  console.log("=== Creem Configuration Report ===");
  
  if (status.isValid) {
    console.log("✅ Configuration is valid!");
  } else {
    console.log("❌ Configuration has errors!");
  }
  
  console.log("\nEnvironment Variables:");
  Object.entries(status.config).forEach(([key, value]) => {
    if (key === "creemApiKey" && value) {
      console.log(`  ${key}: ${value.substring(0, 10)}... (${value.length} chars)`);
    } else if (key === "creemWebhookSecret" && value) {
      console.log(`  ${key}: ${value.substring(0, 8)}... (${value.length} chars)`);
    } else if (key === "creemProducts" && value) {
      try {
        const products = JSON.parse(value);
        const productCount = Object.keys(products).length;
        console.log(`  ${key}: ${productCount} product mappings`);
      } catch {
        console.log(`  ${key}: [INVALID JSON]`);
      }
    } else {
      console.log(`  ${key}: ${value || "[NOT SET]"}`);
    }
  });

  if (status.errors.length > 0) {
    console.log("\n❌ Errors:");
    status.errors.forEach((error) => console.log(`  - ${error}`));
  }

  if (status.warnings.length > 0) {
    console.log("\n⚠️  Warnings:");
    status.warnings.forEach((warning) => console.log(`  - ${warning}`));
  }
  
  console.log("=== End Report ===\n");
}

/**
 * Quick test function to validate Creem client initialization
 */
export function testCreemClientInit(): boolean {
  try {
    const { newCreemClient } = require("@/integrations/creem");
    const client = newCreemClient();
    console.log("✅ Creem client initialized successfully");
    console.log(`   API Key: ${client.apiKey().substring(0, 10)}...`);
    return true;
  } catch (error: any) {
    console.error("❌ Creem client initialization failed:", error.message);
    return false;
  }
}

/**
 * Comprehensive Creem configuration check
 */
export function runCreemDiagnostics(): void {
  console.log("Starting Creem diagnostics...\n");
  
  printCreemConfigReport();
  
  const clientInitSuccess = testCreemClientInit();
  
  const configStatus = validateCreemConfig();
  
  console.log("=== Diagnostics Summary ===");
  console.log(`Configuration Valid: ${configStatus.isValid ? "✅" : "❌"}`);
  console.log(`Client Initialization: ${clientInitSuccess ? "✅" : "❌"}`);
  console.log(`Total Errors: ${configStatus.errors.length}`);
  console.log(`Total Warnings: ${configStatus.warnings.length}`);
  
  if (configStatus.isValid && clientInitSuccess) {
    console.log("\n🎉 Creem is ready to use!");
  } else {
    console.log("\n🔧 Configuration needs fixes before Creem can be used.");
  }
  console.log("========================\n");
}