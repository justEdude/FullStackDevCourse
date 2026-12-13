const morgan = require('morgan')
//googled to see how to log error messages with morgan, google search ai you can do it safely with a simple ? : comparator
// i did struggle a lot here because morgan was not reading error.message
// i googled and the google search ai told me that i needed to attach the error object to res.locals for morgan to track it, and that worked
morgan.token('error-message', (req,res) => {
  return res.statusCode < 400 ?
    'request was successfull' :
    res.locals.errorMessage
})

/* i intend on using a json prettifier library to make morgans req.body output look good
i plan to get started on that once i get to exercise 4.3
but until then i will just use a logger().info import on the post method of the blogs.js controller.
there is just a slight side effect, where the post data shows above the relevant post request instead of below*/

//might have to use eslint here to disable no_unused_vars in the line below if it breaks again
//morgan.token('data', (req, _res) => {return JSON.stringify(req.body)})
morgan.token('statusMessage', (req, res) => {return res.statusMessage})

//development-oriented logging, does not log Chrome devtools automatic request
const morganLog = morgan(':method :url :status :statusMessage :response-time ms - :res[content-length] :error-message', {
/* i googled and the search ai told me (stack overflow seemed to agree with it aswell)
   that apparently its a good idea to declare both req and res in this situation but eslint _ ignore rule was not working for some reason */
  // eslint-disable-next-line no-unused-vars
  skip: (req,_res) => {return req.url.includes('/.well-known/appspecific/com.chrome.devtools.json')}
})

//handles invalid endpoints
//declares response.locals.errorMessage so that morgan can track and display error messages
const unknownEndpoint = (request, response) => {
  response.locals.errorMessage = 'Error: unknown endpoint'
  response.status(404).send({ Error: 'unknown endpoint' })
}

//handles caught errors
const errorHandler = (error, request, response, next) => {
//declares response.locals.errorMessage so that morgan can track and display error messages
  response.locals.errorMessage = error.message

  if(error.name === 'CastError'){
    return response.status(400).send({ error: 'malformatted id' })
  }else if(error.name === 'ValidationError'){
    return response.status(400).send({ error: error.message })
  }
  next(error)
}

//exports everything else
const middleware = () => {
  return {
    morganLog,
    unknownEndpoint,
    errorHandler
  }
}

module.exports = middleware