import mongoose from 'mongoose'
import app from './server/express.js'
import config from './config/config.js'
if(!config.jwtSecret || config.jwtSecret.length<32) throw Error('Set JWT_SECRET (at least 32 characters) in .env')
await mongoose.connect(config.mongoUri)
app.listen(config.port,()=>console.log(`Backend running on http://localhost:${config.port}`))
