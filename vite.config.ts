// import { defineConfig, loadEnv } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";

// export default defineConfig(({ mode }) => {
//   const env = loadEnv(mode, process.cwd(), "VITE_");

//   return {
//     plugins: [react(), tailwindcss()],
//     server: {
//       host: "127.0.0.1",
//       port: 5173,
//       strictPort: true,

//       proxy: {
//         "/api": {
//           target: env.VITE_API_PROXY_TARGET || "http://127.0.0.1:8000",
//           changeOrigin: true,
//         },
//       },
//     },
//   };
// });





import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");

  return {
    plugins: [react(), tailwindcss()],
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,

      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET || "https://api.habitree.fpna.ir",
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
