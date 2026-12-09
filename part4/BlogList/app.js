/* Node.js may be failing to resolve MongoDB's SRV records even when your OS DNS works correctly
   The fix is to explicitly set DNS servers in Node.js at the very top of your entry file,
   before any other imports */
const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])

const express = require('express')
const mongoose = require('mongoose')
const config = require('./utils/config')
const BlogRouter = require('./controllers/blogs')

const app = express()

console.log(`connecting to ${config().MONGODB_URI}`) //placeholder until morgan is configured

mongoose.connect(config().MONGODB_URI, { family: 4 })
  .then(() => {
    console.log('connected to mongoDB via port', config().PORT) //placeholder until morgan is configured
  })
  .catch(error => {
    console.error(error) //placeholder until morgan is configured
  })
app.use(express.json())
app.use('/api/blogs', BlogRouter)

module.exports = app

