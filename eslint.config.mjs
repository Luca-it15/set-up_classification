import parser from "@babel/eslint-parser";
export default [
  {
    files: ["src/**/*.{tsx,ts}", "scripts/**/*.mts", "server.mts"],
    languageOptions: {
      parser,
      parserOptions: {
        requireConfigFile: false,
        babelOptions: {
          babelrc: false,
          configFile: false,
          parserOpts: { plugins: ["jsx", "typescript"] },
        },
      },
    },
    rules: {
      "no-debugger": "error",
      "no-dupe-else-if": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "no-self-assign": "error",
      "no-dupe-keys": "error",
    },
  },
];
