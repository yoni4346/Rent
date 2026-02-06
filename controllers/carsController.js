// controllers/carsController.js
const Car = require('../models/Car');

// @desc    Get all cars
// @route   GET /api/cars
// @access  Public
exports.getAllCars = async (req, res) => {
    try {
        const cars = await Car.find();
        res.status(200).json(cars);
    } catch (error) {
        res.status(500).json({ error: 'Server Error' });
    }
};

// @desc    Update a car
// @route   PUT /api/cars/:id
// @access  Private/Admin
exports.updateCar = async (req, res) => {
    try {
        // Find the car first to get the old image URL
        const carToUpdate = await Car.findById(req.params.id);
        if (!carToUpdate) {
            return res.status(404).json({ error: 'Car not found' });
        }

        // The form data is in the body
        const updatedData = { ...req.body };

        // If a new file was uploaded, update the image path
        if (req.file) {
            updatedData.image = req.file.path;
            // Note: In a production app, you might want to delete the old image from Cloudinary here
        }

        // Convert features string back to array if it exists
        if (updatedData.features && typeof updatedData.features === 'string') {
            updatedData.features = updatedData.features.split(',').map(f => f.trim());
        }

        const car = await Car.findByIdAndUpdate(req.params.id, updatedData, {
            new: true, // Return the updated document
            runValidators: true,
        });

        res.status(200).json(car);
    } catch (error) {
        console.error("UPDATE CAR ERROR: ", error);
        res.status(400).json({ error: 'Failed to update car', details: error.message });
    }
};

exports.updateCarAvailable = async (req, res) => {
    try {
        const { id } = req.params;
        const { available } = req.body

        const car = await Car.findById(id); // ✅ use findById

        if (!car) {
            return res.status(404).json({ success: false, message: "Car not found" });
        }

        car.available = available;
        await car.save(); // ✅ save the updated document

        res.status(200).json({ success: true, car }); // ✅ send updated booking
    } catch (error) {
        console.error("UPDATE CAR ERROR:", error);
        res.status(500).json({ error: 'Server error while updating car.' });
    }
};

// @desc    Delete a car
// @route   DELETE /api/cars/:id
// @access  Private/Admin
exports.deleteCar = async (req, res) => {
    try {
        const car = await Car.findByIdAndDelete(req.params.id);
        if (!car) {
            return res.status(404).json({ error: 'Car not found' });
        }
        res.status(200).json({ message: 'Car deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Server Error' });
    }
};



// @desc    Get a single car by its ID
// @route   GET /api/cars/:id
// @access  Public
exports.getCarById = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);

        if (!car) {
            return res.status(404).json({ error: 'Car not found' });
        }

        res.status(200).json(car);
    } catch (error) {
        console.error('ERROR FETCHING CAR BY ID:', error);
        // If the ID format is invalid, Mongoose might throw an error
        res.status(500).json({ error: 'Server Error or Invalid Car ID' });
    }
};


exports.addCar = async (req, res) => {
    // All the text fields from your form will be in `req.body`
    const { make, model, year, type, transmission, seats, fuelType, price, features, available } = req.body;

    // The `upload` middleware makes the file details available in `req.file`.
    // We must check if the file exists.
    if (!req.file) {
        return res.status(400).json({ error: 'Image file is required.' });
    }
    // `req.file.path` contains the secure URL of the uploaded image on Cloudinary
    const image = req.file.path;

    try {
        const newCar = new Car({
            make,
            model,
            year,
            type,
            transmission,
            seats,
            fuelType,
            price,
            available: available !== undefined ? available : true, // Handle availability
            image, // Use the URL from Cloudinary, not from the form body
            features: features ? features.split(',').map(f => f.trim()) : []
        });

        const car = await newCar.save();
        res.status(201).json(car);
    } catch (error) {
        // This provides more detailed feedback if something goes wrong
        console.error('ERROR ADDING CAR:', error);
        res.status(400).json({
            error: 'Failed to add car. Please ensure all required fields are filled correctly.',
            details: error.message
        });
    }
};

