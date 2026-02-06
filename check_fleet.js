const mongoose = require('mongoose');
require('dotenv').config();
const Car = require('./models/Car');
const fs = require('fs');

async function check() {
    await mongoose.connect(process.env.MONGO_URI);
    const cars = await Car.find();
    let out = "--- Current Car Status ---\n";
    cars.forEach(car => {
        out += `${car.make} ${car.model} ($${car.price}): ID=${car._id}, Available=${car.available}\n`;
    });
    fs.writeFileSync('fleet_check.txt', out);
    process.exit();
}

check().catch(err => {
    console.error(err);
    process.exit(1);
});
