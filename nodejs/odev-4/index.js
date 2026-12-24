const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, 'employees.json');
const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = data => fs.writeFileSync(file, JSON.stringify(data, null, 2));

// CREATE
write({ name: 'Employee 1 Name', salary: 2000 });
// READ
console.log('Okunan:', read());
// UPDATE
write({ ...read(), salary: 2500 });
console.log('Güncellenen:', read());
// DELETE
fs.unlinkSync(file);
console.log('Dosya silindi.');
