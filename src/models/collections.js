import { getDb } from "../db.js";
export const getProductsCollection = () => getDb().collection("products");
export const getJobsCollection = () => getDb().collection("jobs");
export const getApplicationsCollection = () => getDb().collection("applications");
export const getWishlistCollection = () => getDb().collection("wishlist");
export const getChatMessagesCollection = () => getDb().collection("chat_messages");
export const getReviewsCollection = () => getDb().collection("reviews");
export const getServicesCollection = () => getDb().collection("services");
export const getTeamCollection = () => getDb().collection("team");
export const getInterviewsCollection = () => getDb().collection("interviews");
//# sourceMappingURL=collections.js.map