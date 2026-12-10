/* Node.js may be failing to resolve MongoDB's SRV records even when your OS DNS works correctly
   The fix is to explicitly set DNS servers in Node.js at the very top of your entry file,
   before any other imports */
const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])

const express = require('express')
const mongoose = require('mongoose')
const config = require('./utils/config')
const BlogRouter = require('./controllers/blogs')
const logger = require('./utils/logger')
const middleware = require('./utils/middleware')

const app = express()

logger().info(`connecting to ${config().MONGODB_URI}`)

mongoose.connect(config().MONGODB_URI, { family: 4 })
  .then(() => {
    logger().info('connected to mongoDB via port', config().PORT)
  })
  .catch((error) => {
    logger().error('error', error)
  })
app.use(express.json())
app.use(middleware().morganLog)
app.use('/api/blogs', BlogRouter)

//app.use(middleware().errorHandler) (again, custom error handler will likely be needed in the future so code is awaiting)
module.exports = app

