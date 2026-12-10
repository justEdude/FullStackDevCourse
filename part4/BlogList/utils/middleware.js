const morgan = require('morgan')
//development-oriented logging, does not log Chrome devtools automatic request
const morganLog = morgan('dev', {
  skip: (req) => {return req.url.includes('/.well-known/appspecific/com.chrome.devtools.json')}
})
//default error handler is perfect right now but a custom error handler will very likely be needed in the future so code is ready
/* const errorHandler = (error, request, response, next) => {
  next(error)
} */

const middleware = () => {
  return {
    morganLog,
  //  errorHandler (again, custom error handler will likely be needed in the future so code is awaiting)
  }
}

module.exports = middleware