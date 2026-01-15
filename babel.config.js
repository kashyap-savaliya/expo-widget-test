const path = require("path");
module.exports = function (api) {
  api.cache(true);
  // eslint-disable-next-line no-undef
  const widgetDir = path.join(__dirname, "widget");
  const normalizedWidgetDir = widgetDir.replace(/\\/g, "/");
  
  return {
    presets: [
      [
        "babel-preset-expo",
        {
          // React Compiler cannot run on widget files because they are invoked outside react
          // Widgets run in a separate context and React Compiler optimizations can break them
          "react-compiler": {
            sources: (filename) => {
              if (!filename) {
                return true;
              }
              // Normalize the filename to handle both Windows and Unix paths
              const normalizedFile = filename.replace(/\\/g, "/");
              // Check if the file is in the widget directory
              // Handle both absolute and relative paths, and different path formats
              const isWidgetFile = 
                normalizedFile.includes("/widget/") || 
                normalizedFile.includes("\\widget\\") ||
                normalizedFile.endsWith("/widget") ||
                normalizedFile.endsWith("\\widget") ||
                normalizedFile.startsWith(normalizedWidgetDir);
              
              // Exclude widget files from React Compiler
              return !isWidgetFile;
            },
          },
        },
      ],
    ],
    plugins: ["react-native-reanimated/plugin"],
  };
};
