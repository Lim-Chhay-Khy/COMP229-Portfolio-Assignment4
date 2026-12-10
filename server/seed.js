import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import config from '../config/config.js'
import {User,models} from './express.js'
import {projects,education} from './initial-data.js'
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(), password=process.env.ADMIN_PASSWORD
if(!email||!password||password.length<8) throw Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env')
await mongoose.connect(config.mongoUri)
try {
 if(!await User.exists({email})) await User.create({name:'Portfolio Admin',email,password:await bcrypt.hash(password,12),role:'admin'})
 else if(!await User.exists({email,role:'admin'})) throw Error('Admin email already belongs to a regular user')
 for(const [key,items] of Object.entries({projects,education})) if(!await models[key].countDocuments()) await models[key].insertMany(items)
 console.log('Seed complete')
} finally {await mongoose.disconnect()}
