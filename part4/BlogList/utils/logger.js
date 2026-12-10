const info = (...params) => {
  console.log(...params)
}

const error = (...params) => {
  console.error(...params)
}

const logger = () => {
  return {
    info,
    error
  }
}

module.exports = logger