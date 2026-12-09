import mongoose from 'mongoose'
import { config } from './config.js'

export async function connectDb() {
  await mongoose.connect(config.mongoUri, {
    dbName: config.mongoDb,
    serverSelectionTimeoutMS: 10000,
  })
}

export function disconnectDb() {
  return mongoose.disconnect()
}
