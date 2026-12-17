const morgan = require('morgan')
const color = require('./color')
const chalk = require('chalk')

/* googled to see how to log error messages with morgan, google search ai you can do it safely with a simple ? : comparator
   i did struggle a lot here because morgan was not reading error.message
   i googled and the google search ai told me that i needed to attach the error object to res.locals for morgan to track it, and that worked

   the regex below checks for \" before and after words, and replaces them with {} to look cleaner, also displays the request method
   for better clarity regex code sourced from google search ai, req.method object to display the request method also sourced from google search ai */
morgan.token('error-message', (req,res) => {
  const message = res.statusCode < 400
    ? `${ req.method } request successfull`
    : res.locals.errorMessage.replace(new RegExp('(\\")(\\w+)(\\")', 'g'), '{$2}')
  //assigned variable here, needed to debug and this made debugging easier
  return message
})

/* ok so, i wanted to remove the extremely ugly slashes and "" literals from my morgans request.body log
   I wanted to just filter the bad characters from the message, it should have been simple, but it took me an entire morning
   the google search ai made it very easy to find new answers, methods and code
   and eventually i settled on this, it looked promising and i also never tried new RegExp before, so i chose this
   the replace function uses a regex pattern that checks for \n or \" over the whole data 'g' and then replaces it with ''.

   Its not my code but i am glad i did not give up. I also know a little more about regex then i used to, and can also reuse this
*/
morgan.token('data', (req) => {
  return !req.body
    ? '-No Data to be Parsed-'
    : JSON.stringify(req.body, null, 1).replace(new RegExp('\\n|\\"', 'g'), '')
})
/* according to google search ai morgan needs the request parameter even when its not declared
   in those cases an underscore can be used to indicate the undeclared variable is intentionally there */
//logs status message
morgan.token('statusMessage', (_req, res) => {return res.statusMessage})


/* const morganLog = morgan(':method :url :status :statusMessage :response-time ms - :res[content-length] - :error-message \n:data', {
  skip: (req) => {return req.url.includes('/.well-known/appspecific/com.chrome.devtools.json')},
})
 */

/* so i struggled for an entire day trying to get morgan to write color, all it did was write literaly ANSI chars
   among many other things the google search ai search told me to update my morgan method and check if the process.std.write stream logged colors correctly, it did so i tried changing my return, to see if that was the problem
   it did, but morgan was still broken, so i tought to change my return to an array and that worked.
   i googled why that was the case, and the search ai told me it was broken because morgan logs strings
   like they are the final formatted log line and prints literal ANSI chars instead of colored logs however morgan preserves ANSI color codes
   on strings inside objects/arrays*/

/* development-oriented logging, does not log Chrome devtools automatic request
   \n declared here to force morgan to log the request body in its own line for the sake of readability
   again solution sourced from google search ai */
const morganLog = morgan((tokens, req, res) => {
  const code = color(res.statusCode)
  return[
    tokens.method(req, res),
    tokens.url(req, res),
    [chalk[code](tokens.status(req, res))],
    [chalk[code](tokens.statusMessage(req, res))],
    tokens['response-time'](req, res), 'ms', '-',
    tokens.res(req, res, 'content-length'), '-',
    [chalk[code](tokens['error-message'](req, res))], '\n',
    [chalk[code](tokens.data(req, res))]
  ].join(' ')
},
{
  skip: (req) => {return req.url.includes('/.well-known/appspecific/com.chrome.devtools.json')},
})

// handles invalid endpoints, also declares response.locals.errorMessage so that morgan can track and display error messages
const unknownEndpoint = (request, response) => {
  response.locals.errorMessage = 'Error: unknown endpoint'
  response.status(404).send({ Error: 'unknown endpoint' })
}

// handles caught errors
const errorHandler = (error, request, response, next) => {
// declares response.locals.errorMessage so that morgan can track and display error messages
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