module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      [
        "module-resolver",
        {
          root: ["./"],
          alias: {
            "@fitness-buddy/models": "../models/src",
            "@": "./",
          },
        },
      ],
      "react-native-reanimated/plugin",
    ],
  };
};
