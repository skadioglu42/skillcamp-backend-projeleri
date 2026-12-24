// Kullanım: node index.js 5
const radius = Number(process.argv[2]);

if (!Number.isFinite(radius) || radius < 0) {
  console.log('Kullanım: node index.js <yarıçap>');
  process.exit(1);
}

const area = Math.PI * radius ** 2;
console.log(`Yarıçapı ${radius} olan dairenin alanı: ${area}`);
