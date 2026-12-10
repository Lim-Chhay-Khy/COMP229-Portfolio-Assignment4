import express from 'express'
import compression from 'compression'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import config from '../config/config.js'
const app = express()
app.disable('x-powered-by')
app.use(compression())
app.use(express.json({ limit: '100kb' }))
const User = mongoose.model('User', new mongoose.Schema({name:{type:String,required:true,trim:true},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,required:true,select:false},role:{type:String,enum:['user','admin'],default:'user'} }))
const required = {type:String,required:true,trim:true}
const models = {
 contacts: mongoose.model('Contact',new mongoose.Schema({firstname:required,lastname:required,email:required,phone:String,message:String},{timestamps:true})),
 education: mongoose.model('Education',new mongoose.Schema({credential:required,institution:required,date:required,details:String},{timestamps:true})),
 projects: mongoose.model('Project',new mongoose.Schema({title:required,subtitle:String,context:String,date:String,image:String,tags:[String],highlights:[String]},{timestamps:true}))
}
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next)
const authenticate = wrap(async(req,res,next)=>{
 try { const token=req.headers.authorization?.split(' ')[1]; const decoded=jwt.verify(token,config.jwtSecret); req.user=await User.findById(decoded.sub); if(!req.user) throw Error(); next() } catch {res.status(401).json({error:'Please sign in'})}
})
const admin=(req,res,next)=>req.user.role==='admin'?next():res.status(403).json({error:'Admin access required'})
app.post('/api/users',wrap(async(req,res)=>{
 const {name,email,password}=req.body
 if(typeof name!=='string'||!name.trim()||typeof email!=='string'||!/^\S+@\S+\.\S+$/.test(email)||typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72) return res.status(400).json({error:'Enter a valid name, email and password (8–72 bytes)'})
 const user=await User.create({name,email,password:await bcrypt.hash(password,12),role:'user'});res.status(201).json({id:user.id,name:user.name,role:user.role})
}))
app.post('/auth/signin',wrap(async(req,res)=>{
 const {email,password}=req.body;if(typeof email!=='string'||typeof password!=='string')return res.status(400).json({error:'Email and password required'})
 const user=await User.findOne({email:email.trim().toLowerCase()}).select('+password');if(!user||!await bcrypt.compare(password,user.password))return res.status(401).json({error:'Invalid credentials'})
 res.json({token:jwt.sign({sub:user.id},config.jwtSecret,{expiresIn:'1h'}),user:{id:user.id,name:user.name,role:user.role}})
}))
app.get('/auth/signout',(req,res)=>res.json({message:'Signed out'}))
app.get('/health',(req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({database:mongoose.connection.readyState===1?'connected':'disconnected'}))
for(const [resource,Model] of Object.entries(models)){
 const base='/api/'+resource; const readers=resource==='contacts'?[authenticate,admin]:[]
 const clean=body=>Object.fromEntries(Object.keys(Model.schema.paths).filter(k=>!['_id','__v','createdAt','updatedAt'].includes(k)&&Object.hasOwn(body,k)).map(k=>[k,body[k]]))
 app.get(base,...readers,wrap(async(req,res)=>res.json(await Model.find())))
 app.get(base+'/:id',...readers,wrap(async(req,res)=>{const doc=await Model.findById(req.params.id);return doc?res.json(doc):res.status(404).json({error:'Not found'})}))
 app.post(base,authenticate,admin,wrap(async(req,res)=>res.status(201).json(await Model.create(clean(req.body)))))
 app.put(base+'/:id',authenticate,admin,wrap(async(req,res)=>{const doc=await Model.findByIdAndUpdate(req.params.id,clean(req.body),{new:true,runValidators:true});return doc?res.json(doc):res.status(404).json({error:'Not found'})}))
 app.delete(base+'/:id',authenticate,admin,wrap(async(req,res)=>{const doc=await Model.findByIdAndDelete(req.params.id);return doc?res.json({message:'Deleted'}):res.status(404).json({error:'Not found'})}))
}
// Serve the React production build on the same origin as the APIs.
const dist = fileURLToPath(new URL('../client/dist/', import.meta.url))
app.use(['/api', '/auth'], (req, res) => res.status(404).json({ error: 'Not found' }))
app.use('/assets', express.static(path.join(dist, 'assets'), { maxAge: '1y', immutable: true }))
app.use(express.static(dist, { maxAge: '1h', index: false }))
app.get('/', (req, res) => {
 res.set('Cache-Control', 'no-cache')
 res.sendFile(path.join(dist, 'index.html'))
})
app.use((err,req,res,next)=>res.status(err.code===11000?409:['ValidationError','CastError'].includes(err.name)?400:500).json({error:err.code===11000?'Email already exists':['ValidationError','CastError'].includes(err.name)?err.message:'Server error'}))
export {User,models}
export default app
