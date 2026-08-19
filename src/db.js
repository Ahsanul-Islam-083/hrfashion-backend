import { MongoClient } from "mongodb";
if (!process.env.MONGODB_URI) {
    throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}
if (!process.env.DATABASE_NAME) {
    throw new Error('Invalid/Missing environment variable: "DATABASE_NAME"');
}
const uri = process.env.MONGODB_URI;
let client;
export const connectDB = async () => {
    client = new MongoClient(uri);
    // await client.connect();
    console.log("Connected to MongoDB");
};
export const getDb = () => {
    if (!client) {
        throw new Error("Call connectDB first");
    }
    return client.db(process.env.DATABASE_NAME);
};
//# sourceMappingURL=db.js.map