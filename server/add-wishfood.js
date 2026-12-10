import mongoose from 'mongoose'
import config from '../config/config.js'
import { models } from './express.js'
import { wishfoodProject } from './initial-data.js'

// Add only WishFood to the current database. Keep all existing project records.
async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Configure MONGODB_URI in your .env file first.')
  }
  try {
    await mongoose.connect(config.mongoUri)
    const result = await models.projects.updateOne(
      { title: /^WishFood$/i },
      { $setOnInsert: wishfoodProject },
      { upsert: true, runValidators: true },
    )
    console.log(result.upsertedCount ? 'WishFood added successfully!' : 'WishFood already exists; existing details were preserved.')
  } finally {
    await mongoose.disconnect()
  }
}

main().catch((error) => {
  console.error('Could not add WishFood:', error.message)
  process.exitCode = 1
})
