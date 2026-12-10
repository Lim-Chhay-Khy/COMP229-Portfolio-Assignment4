import 'dotenv/config'
export default { port: process.env.PORT || 3000, mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Portfolio', jwtSecret: process.env.JWT_SECRET }
