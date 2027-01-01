import { Router } from 'express';
import {
  adminCreateCategory,
  adminCreateProduct,
  adminDeleteCategory,
  adminDeleteProduct,
  adminListReviews,
  adminListUsers,
  adminUpdateProduct,
  getAdminOverview,
} from '../controllers/adminController.ts';
import {
  claimInitialAdmin,
  getAdminStatus,
  getCurrentUser,
  getMeta,
  loginUser,
  registerUser,
} from '../controllers/authController.ts';
import { compareProducts } from '../controllers/comparisonController.ts';
import {
  getCategories,
  getHomeData,
  getProductBrands,
  getProductById,
  getProducts,
  getRecommendations,
} from '../controllers/productController.ts';
import {
  addWishlistItem,
  editReview,
  getMyReviews,
  getProductReviews,
  getRecentlyViewed,
  getWishlist,
  postReview,
  removeReview,
  removeWishlistItem,
  trackRecentlyViewed,
} from '../controllers/userActivityController.ts';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.ts';

const apiRouter = Router();

// Platform meta / storage status
apiRouter.get('/meta', getMeta);

// Auth routes
apiRouter.get('/auth/admin-status', getAdminStatus);
apiRouter.post('/auth/claim-admin', claimInitialAdmin);
apiRouter.post('/auth/register', registerUser);
apiRouter.post('/auth/login', loginUser);
apiRouter.get('/auth/me', requireAuth, getCurrentUser);

// Public catalog & discovery routes (optionalAuth enables wishlist-based recs and recently viewed)
apiRouter.get('/categories', getCategories);
apiRouter.get('/products/home', optionalAuth, getHomeData);
apiRouter.get('/products/brands', getProductBrands);
apiRouter.get('/products/recommendations', optionalAuth, getRecommendations);
apiRouter.get('/products', getProducts);
apiRouter.get('/products/:id', optionalAuth, getProductById);

// Product comparison route
apiRouter.get('/compare', compareProducts);

// Reviews routes
apiRouter.get('/reviews/product/:productId', getProductReviews);
apiRouter.get('/reviews/me', requireAuth, getMyReviews);
apiRouter.post('/reviews', requireAuth, postReview);
apiRouter.put('/reviews/:id', requireAuth, editReview);
apiRouter.delete('/reviews/:id', requireAuth, removeReview);

// Wishlist routes (per authenticated user)
apiRouter.get('/wishlist', requireAuth, getWishlist);
apiRouter.post('/wishlist/:productId', requireAuth, addWishlistItem);
apiRouter.delete('/wishlist/:productId', requireAuth, removeWishlistItem);

// Recently viewed routes (per authenticated user)
apiRouter.get('/recently-viewed', requireAuth, getRecentlyViewed);
apiRouter.post('/recently-viewed/:productId', requireAuth, trackRecentlyViewed);

// Protected Admin routes
apiRouter.get('/admin/overview', requireAuth, requireAdmin, getAdminOverview);
apiRouter.post('/admin/products', requireAuth, requireAdmin, adminCreateProduct);
apiRouter.put('/admin/products/:id', requireAuth, requireAdmin, adminUpdateProduct);
apiRouter.delete('/admin/products/:id', requireAuth, requireAdmin, adminDeleteProduct);
apiRouter.post('/admin/categories', requireAuth, requireAdmin, adminCreateCategory);
apiRouter.delete('/admin/categories/:id', requireAuth, requireAdmin, adminDeleteCategory);
apiRouter.get('/admin/users', requireAuth, requireAdmin, adminListUsers);
apiRouter.get('/admin/reviews', requireAuth, requireAdmin, adminListReviews);

export default apiRouter;
