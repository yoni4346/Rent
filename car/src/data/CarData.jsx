import car1 from '../assets/images/car1.webp'
import car3 from '../assets/images/car3.webp'
import car2 from '../assets/images/car2.webp'
import car4 from '../assets/images/car1.webp'
import car5 from '../assets/images/car1.webp'





const carData = [
  {
    id: 1,
    make: 'Toyota',
    model: 'Camry',
    year: 2022,
    type: 'Sedan',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    price: 45,
    available: true,
    image: car1,
    features: ['Bluetooth', 'Backup Camera', 'Keyless Entry', 'Air Conditioning']
  },
  {
    id: 2,
    make: 'Honda',
    model: 'CR-V',
    year: 2021,
    type: 'SUV',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Hybrid',
    price: 60,
    available: true,
    image: car2,
    features: ['Apple CarPlay', 'Android Auto', 'Lane Assist', 'Sunroof']
  },
  {
    id: 3,
    make: 'Ford',
    model: 'F-150',
    year: 2023,
    type: 'Truck',
    transmission: 'Automatic',
    seats: 3,
    fuelType: 'Gasoline',
    price: 75,
    available: true,
    image: car3,
    features: ['Towing Package', '4WD', 'Heated Seats', 'Touchscreen']
  },
  {
    id: 4,
    make: 'BMW',
    model: 'X5',
    year: 2022,
    type: 'Luxury',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Gasoline',
    price: 120,
    available: false,
    image: car4,
    features: ['Leather Seats', 'Navigation', 'Premium Sound', 'Panoramic Roof']
  },
  {
    id: 5,
    make: 'Tesla',
    model: 'Model 3',
    year: 2023,
    type: 'Electric',
    transmission: 'Automatic',
    seats: 5,
    fuelType: 'Electric',
    price: 90,
    available: true,
    image: car5,
    features: ['Autopilot', 'Touchscreen', 'Keyless', 'Over-the-air Updates']
  }
];

export default carData;