import { getProductsCollection, getJobsCollection, getApplicationsCollection, getWishlistCollection, getChatMessagesCollection, getReviewsCollection, getInterviewsCollection, } from "../models/collections.js";
export const ensureIndexes = async () => {
    const products = getProductsCollection();
    await products.createIndex({ category: 1 });
    await products.createIndex({ featured: 1 });
    const jobs = getJobsCollection();
    await jobs.createIndex({ status: 1 });
    const applications = getApplicationsCollection();
    await applications.createIndex({ jobId: 1 });
    await applications.createIndex({ userId: 1 });
    await applications.createIndex({ status: 1 });
    const wishlist = getWishlistCollection();
    await wishlist.createIndex({ userId: 1, productId: 1 }, { unique: true });
    const chatMessages = getChatMessagesCollection();
    await chatMessages.createIndex({ userId: 1 });
    await chatMessages.createIndex({ sessionId: 1 });
    const reviews = getReviewsCollection();
    await reviews.createIndex({ productId: 1 });
    await reviews.createIndex({ parentId: 1 });
    const interviews = getInterviewsCollection();
    await interviews.createIndex({ applicationId: 1 }, { unique: true });
    await interviews.createIndex({ userId: 1 });
    await interviews.createIndex({ "securityEvents.lastDetectedAt": -1 });
    console.log("MongoDB indexes ensured");
};
//# sourceMappingURL=indexes.js.map