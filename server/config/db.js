
import mongoose from "mongoose";

let indexingStatus = {
  status: "pending",
  models: {},
};

export const getIndexingStatus = () => ({
  status: indexingStatus.status,
  models: indexingStatus.models,
});

const initializeIndexes = async () => {
  indexingStatus = { status: "building", models: {} };
  const modelEntries = Object.entries(mongoose.models);

  if (modelEntries.length === 0) {
    indexingStatus = { status: "ready", models: {} };
    return indexingStatus;
  }

  await Promise.all(
    modelEntries.map(async ([name, model]) => {
      try {
        await model.init();
        const indexes = typeof model.collection?.indexes === "function"
          ? await model.collection.indexes()
          : [];

        indexingStatus.models[name] = {
          status: "ready",
          indexes: indexes.map((index) => ({
            name: index.name,
            keys: index.key,
          })),
        };
      } catch (error) {
        indexingStatus.models[name] = {
          status: "error",
          error: error.message,
        };
        throw error;
      }
    })
  );

  indexingStatus.status = "ready";
  return indexingStatus;
};

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");

    try {
      const status = await initializeIndexes();
      console.log(
        `MongoDB indexing status: ${status.status} (${Object.keys(status.models).length} models)`
      );
    } catch (error) {
      indexingStatus.status = "error";
      console.error("MongoDB indexing check failed:", error.message);
    }
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;
