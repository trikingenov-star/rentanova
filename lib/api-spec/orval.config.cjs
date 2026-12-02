// Regenerate the React Query hooks after editing openapi.yaml:  npm run codegen
const path = require("path");
const root = path.resolve(__dirname, "..", "..");
module.exports = {
  api: {
    input: { target: path.join(root, "lib/api-spec/openapi.yaml") },
    output: {
      workspace: path.join(root, "src/api-client"),
      target: "generated",
      client: "react-query",
      httpClient: "fetch",
      mode: "split",
      baseUrl: "/api",
      clean: true,
      override: {
        fetch: { includeHttpResponseReturnType: false },
        mutator: { path: path.join(root, "src/api-client/custom-fetch.ts"), name: "customFetch" },
      },
    },
  },
};
