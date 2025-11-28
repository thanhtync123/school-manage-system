export default {
  testEnvironment: "node",
  roots: ["<rootDir>/src/__tests__"],
  testMatch: ["**/*.test.js"],
  transform: {
    "^.+\\.jsx?$": "babel-jest"
  },
  reporters: [
    "default",
    ["jest-html-reporter", {
      pageTitle: "Hệ thống giáo dục - Test Report",
      outputPath: "./src/__tests__/reports/test-report.html",
      includeFailureMsg: true,
      includeSuiteFailure: true
    }]
    
  ],
  moduleFileExtensions: ["js", "jsx", "json", "node"],
  setupFilesAfterEnv: []
};
