import mongoose, { Schema } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    image: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, required: true, trim: true, maxlength: 60 },
    category: { type: String, required: true, lowercase: true, trim: true, index: true },
    categoryName: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: null },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    description: { type: String, required: true, trim: true },
    features: { type: [String], default: [] },
    specifications: { type: Map, of: String, default: {} },
    warranty: { type: String, default: '1 year standard manufacturer warranty' },
    availability: {
      type: String,
      enum: ['in_stock', 'limited', 'out_of_stock'],
      default: 'in_stock',
    },
    isTrending: { type: Boolean, default: false },
    isSampleData: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const reviewSchema = new Schema(
  {
    productId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: '', trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 1200 },
  },
  { timestamps: true }
);
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

const wishlistSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: String, required: true },
  },
  { timestamps: true }
);
wishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });

const recentlyViewedSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: String, required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
recentlyViewedSchema.index({ userId: 1, productId: 1 }, { unique: true });

export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);
export const CategoryModel = mongoose.models.Category || mongoose.model('Category', categorySchema);
export const ProductModel = mongoose.models.Product || mongoose.model('Product', productSchema);
export const ReviewModel = mongoose.models.Review || mongoose.model('Review', reviewSchema);
export const WishlistModel = mongoose.models.Wishlist || mongoose.model('Wishlist', wishlistSchema);
export const RecentlyViewedModel =
  mongoose.models.RecentlyViewed || mongoose.model('RecentlyViewed', recentlyViewedSchema);
