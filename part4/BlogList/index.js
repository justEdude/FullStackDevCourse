const app = require('./app')
const config = require('./utils/config')
//const morgan = require('./utils/morgan')

app.listen(config().PORT, () => {
  console.log(`server running on ${config().PORT}`) //placeholder until morgan has been configured
})