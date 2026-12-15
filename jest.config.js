const shared = {
  testEnvironment: "node",
  moduleNameMapper: {
    "^(@/db|\\.)/client$": "<rootDir>/test/support/db.ts",
    "^@/(.*)$": "<rootDir>/src/$1",
    "^expo-crypto$": "<rootDir>/test/support/crypto.ts",
    "^react-native-quick-crypto$": "<rootDir>/test/support/crypto.ts",
  },
  transformIgnorePatterns: ["/node_modules/(?!(\\.pnpm/)?@noble)"],
};

/** @type {import('jest').Config} */
module.exports = {
  projects: [
    { ...shared, displayName: "unit", roots: ["<rootDir>/test/unit"] },
    {
      ...shared,
      displayName: "integration",
      roots: ["<rootDir>/test/integration"],
      setupFilesAfterEnv: ["<rootDir>/test/support/setup.ts"],
    },
  ],
};
