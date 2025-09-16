const Product = require('../models/productModel');
const Variant = require('../models/variantModel');
const catchAsyncErrors = require('../middlewares/catchAsyncErrors');
const ErrorHandler = require('../utils/errorHandler');
const { uploadOne, deleteOne } = require('../utils/uploadImages');
const { getPublicId } = require('../utils/helpers');

// --- Create a new Product (and its first default variant) ---
exports.createProduct = catchAsyncErrors(async (req, res, next) => {
  // 1. Check for the variant's image file
  if (!req.file) {
    return next(new ErrorHandler('The default variant image is required.', 400));
  }

  // 2. Upload the variant's image to Cloudinary
  const result = await uploadOne(req.file);
  // const result = {url:"https://image.jpeg"}
  
  // 3. Create the first Variant document
  // The request body will contain both product and variant details
  const defaultVariantData = {
    design: req.body.designId,
    fabric: req.body.fabricId,
    color: req.body.colorId,
    price: req.body.price,
    combinationImage: result.url,
  };
  
  const newVariant = await Variant.create(defaultVariantData);

  // 4. Create the Product document, linking the new variant
  const productData = {
    productName: req.body.productName,
    description: req.body.description,
    defaultVariant: newVariant._id, // Link to the variant we just created
  };
  const newProduct = await Product.create(productData);

  // 5. Link the variant back to the new product and save
  newVariant.product = newProduct._id;
  await newVariant.save();

  res.status(201).json({
    success: true,
    data: newProduct,
    message: "Product created successfully"
  });
});


// --- Get All Products ---
exports.getAllProducts = catchAsyncErrors(async (req, res, next) => {
  const products = await Product.find({ isActive: true })
    .populate({
      path: 'defaultVariant',
      populate: {
        path: 'design fabric color',
        select: 'designName fabricName colorName colorHex' // Adjust fields as needed
      }
    });

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});


// --- Update a Product's details ---
exports.updateProduct = catchAsyncErrors(async (req, res, next) => {
  // This only updates product details, not the variant image.
  // Variant details should be updated via the variantController.
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!product) {
    return next(new ErrorHandler('Product not found', 404));
  }

  res.status(200).json({
    success: true,
    data: product,
    message:"Product updated successfully"
  });
});


// --- Delete a Product (and all its associated variants) ---
exports.deleteProduct = catchAsyncErrors(async (req, res, next) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    return next(new ErrorHandler('Product not found', 404));
  }

  // 1. Find all variants associated with this product
  const variants = await Variant.find({ product: product._id });

  // 2. Delete all associated images from Cloudinary
  if (variants.length > 0) {
    const imageIds = variants.map(v => getPublicId(v.combinationImage));
    // You might want to create a deleteMany for Cloudinary
    for (const publicId of imageIds) {
      await deleteOne(publicId);
    }
  }

  // 3. Delete all associated variants from the database
  await Variant.deleteMany({ product: product._id });

  // 4. Delete the product itself
  await product.deleteOne();

  res.status(204).json({
    success: true,
    data: null,
    message: "product deleted successfully"
  });
});