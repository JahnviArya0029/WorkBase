import mongoose from "mongoose";

export const connectDB = async () => {
    const uri = process.env.MONGO_URI;

    if (!uri) {
        throw new Error("MONGO_URI is not defined in the environment variables");
    }

    //set strictquery so that mongoose will only allow fields that are defined in the schema and will throw an error if any other fields are present in the query
    mongoose.set("strictQuery", true);

    const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
        family: 4, // Set a timeout for server selection of 15 sec
    });

    //sucess message with host and database name
    console.log(`MongoDB is connected: ${conn.connection.host}/${conn.connection.name}`,

    );
    return conn;
};