import { getDb } from "../db.js";
import type { Product, Job, Application, WishlistItem, ChatMessage, Review, Service, TeamMember, Interview } from "../types/index.js";

export const getProductsCollection = () => getDb().collection<Product>("products");
export const getJobsCollection = () => getDb().collection<Job>("jobs");
export const getApplicationsCollection = () => getDb().collection<Application>("applications");
export const getWishlistCollection = () => getDb().collection<WishlistItem>("wishlist");
export const getChatMessagesCollection = () => getDb().collection<ChatMessage>("chat_messages");
export const getReviewsCollection = () => getDb().collection<Review>("reviews");
export const getServicesCollection = () => getDb().collection<Service>("services");
export const getTeamCollection = () => getDb().collection<TeamMember>("team");
export const getInterviewsCollection = () => getDb().collection<Interview>("interviews");
