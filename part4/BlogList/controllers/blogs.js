const BlogRouter = require('express').Router()
const Blog = require('../models/Blog')
const logger = require('../utils/logger')

BlogRouter.get('/', (request, response, next) => {
  Blog.find({}).then((blogs) => {
    response.json(blogs)
  })
    .catch(error => next(error))
})

BlogRouter.post('/', (request, response, next) => {
  //ok so, i plan to prettify morgans request.body output with a prettifying library (likely once i get to exercises 4.3)
  //until then i will just log the body to the console because it looks a lot better
  //slight side effect is the post data shows above its own post request instead of below
  logger().info(request.body)
  const blog = new Blog(request.body)
  blog.save().then((result) => {
    response.status(201).json(result)
  })
    .catch(error => next(error))
})

module.exports = BlogRouter