# Menggunakan official Node.js image berbasis Debian slim yang stabil untuk Playwright
FROM mcr.microsoft.com/playwright:v1.42.1-jammy

# Membuat direktori kerja di dalam kontainer
WORKDIR /app

# Menyalin file package.json terlebih dahulu agar cache dependensi optimal
COPY package.json ./

# Menginstal dependensi Node.js
RUN npm install

# Menyalin seluruh kode sumber aplikasi
COPY . .

# Membuka port 8080 untuk akses aplikasi
EXPOSE 8080

# Menjalankan aplikasi
CMD ["npm", "start"]
