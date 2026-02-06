// config/cloudinary.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary with the credentials from your .env file
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure a storage instance for Multer
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'car_rental_images', // This will create a folder in your Cloudinary Media Library
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'], // Restricts file types
        transformation: [{ width: 500, height: 500, crop: 'limit' }] // Optional: resizes images on upload
    },
});

// Create the Multer upload middleware using the configured storage
const upload = multer({ storage: storage });

module.exports = upload;