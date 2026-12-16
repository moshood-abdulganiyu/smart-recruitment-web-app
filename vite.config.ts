import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const publicSupabaseUrl = env.VITE_SUPABASE_URL ?? env.SUPABASE_URL;
  const configuredPublicKey = env.VITE_SUPABASE_ANON_KEY;
  const legacyPublishableKey = env.SUPABASE_KEY?.startsWith("sb_publishable_")
    ? env.SUPABASE_KEY
    : undefined;
  const publicSupabaseKey = configuredPublicKey ?? legacyPublishableKey;

  return {
    plugins: [react()],
    define: {
      ...(publicSupabaseUrl
        ? { "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(publicSupabaseUrl) }
        : {}),
      ...(publicSupabaseKey
        ? { "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(publicSupabaseKey) }
        : {}),
    },
  };
});
