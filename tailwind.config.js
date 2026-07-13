/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f5ff",
          100: "#dbe7ff",
          500: "#3b5bfd",
          600: "#2f47d6",
          700: "#2536a3",
          900: "#131b4d",
        },
      },
    },
  },
  plugins: [],
};
