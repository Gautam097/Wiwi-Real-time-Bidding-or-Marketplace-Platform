const mongoose = require('mongoose');

const specificationSchema = mongoose.Schema({
    price: { type: Number, min: 0 },
    size: { type: String, default: null }, // Changed to String to handle varied size formats
    color: { type: String, default: null }, // Changed to String for color names or codes
    storage: { type: String },
    
    // Vehicle-specific fields
    make: { type: String },
    model: { type: String },
    year: { type: Number, min: 1886 }, // Year of manufacture for vehicles
    mileage: { type: Number, min: 0 },
    
    // Property-specific fields
    area: { type: Number, min: 0 }, // Area in square feet or meters
    bedrooms: { type: Number, min: 0 },
    bathrooms: { type: Number, min: 0 },
    
    // Mobile phones and electronic appliances
    brand: { type: String },
    model: { type: String },
    screenSize: { type: String }, // e.g., "6.5 inches"
    batteryLife: { type: String }, // e.g., "24 hours"
    
    // Furniture-specific fields
    material: { type: String }, // e.g., "Wood", "Metal"
    dimensions: { type: String }, // e.g., "80x60x40 cm"
    
    // Bike-specific fields
    type: { type: String }, // e.g., "Mountain", "Road"
    frameSize: { type: String },
    
    // Books-specific fields
    author: { type: String },
    publisher: { type: String },
    ISBN: { type: String },
    
    // Health and beauty products
    weight: { type: String }, // e.g., "500g"
    ingredients: { type: String }, // e.g., "Aloe Vera, Vitamin E"
    
    // Fashion-specific fields
    size: { type: String }, // e.g., "M", "L", "XL"
    material: { type: String }, // e.g., "Cotton", "Polyester"
    
    // Animal and pets-specific fields
    breed: { type: String },
    age: { type: String }, // e.g., "2 years"
    vaccinated: { type: Boolean, default: false },
});

const productDetailSchema = mongoose.Schema(
    {
        subCategoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'subCategory' },
        addedBy : {type:mongoose.Schema.Types.ObjectId, ref: 'user', default: null},
        brand: { type: String },
        description: { type: String },
        details: { type: String },
        specification: specificationSchema,
        quantity: { type: Number, min: 0 },
        productImage: [{ type: String, default: [] }],
        bidders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'user', default: [] }],
        numberOfBidders: { type: Number, default: 0 }
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

module.exports = mongoose.model('product', productDetailSchema);