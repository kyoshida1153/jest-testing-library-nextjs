import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // テスト環境で Next.js アプリを読み込むためのパス
  dir: "./",
});

// Jest のカスタム設定
const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  // セットアップファイルの指定（後述）
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // エイリアス（@/など）を使用している場合
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};

export default createJestConfig(config);
