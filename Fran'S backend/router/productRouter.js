const express = require('express');
const router = express.Router();
const {singleImageUpload} = require('../middlewares/upload');
const {isAuthenticatedUser,isAuthorizedRole} = require("../middlewares/auth")
const {
  createProduct,
  getAllProducts,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');

const variantRoute = require("./variantRouter.js");

router.use('/products/:productId/variants',variantRoute)

router.route('/products')
  .get(getAllProducts)
  .post(isAuthenticatedUser,isAuthorizedRole("admin"),singleImageUpload, createProduct);

router.route('/product/:id')
  .patch(isAuthenticatedUser,isAuthorizedRole("admin"),updateProduct)
  .delete(isAuthenticatedUser,isAuthorizedRole("admin"),deleteProduct);

module.exports = router;