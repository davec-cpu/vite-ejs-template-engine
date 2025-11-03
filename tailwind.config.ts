import type { Config } from "tailwindcss";
const config: Config = {
  // content: [
  //   // "./src/pages/**/*.{ejs,html}",
  //   // "./src/common/**/*.{ejs,html}",
  //   // "./static/**/*.{js,ts,html}", // nếu có JS/HTML trong static
    
  // ],
  content: ["./src/**/*.html", "./src/**/*.ejs", "./static/**/*.js"],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
