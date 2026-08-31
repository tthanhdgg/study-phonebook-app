const express = require('express')
const morgan = require('morgan')
const app = express()

app.use(express.json())
app.use(morgan('tiny'))

morgan.token('body', (request) => {
  return JSON.stringify(request.body)
})

app.use(morgan(':method :url :status :body'))
app.use(express.static('dist'))

let persons = [
  {
    "id": "1",
    "name": "Arto Hellas",
    "number": "040-123456"
  },
  {
    "id": "2",
    "name": "Ada Lovelace",
    "number": "39-44-5323523"
  },
  {
    "id": "3",
    "name": "Dan Abramov",
    "number": "12-43-234345"
  },
  {
    "id": "4",
    "name": "Mary Poppendieck",
    "number": "39-23-6423122"
  }
]

app.get('/api/persons', (request, response) => {
  response.json(persons)
})

app.get('/info', (request, response) => {
  const numberOfPersons = persons.length
  const dateTime = new Date()

  response.send(`
    <p>Phonebook has info for ${numberOfPersons} people</p>
    <p>${dateTime}</p>
    `)
})

app.get('/api/persons/:id', (request, response) => {
  const id = request.params.id
  const person = persons.find(p => p.id === id)

  if(person){
    response.json(person)
  }
  else{
    response.status(404).end()
  }
})

app.delete('/api/persons/:id', (request,response) =>{
  const id = request.params.id
  const person = persons.filter(p => p.id !== id)

  response.status(204).end()
})

const generateId = () =>{
  const maxId = persons.length > 0 
    ? Math.max(...persons.map(n => Number(n.id)))
    : 0
  return String(maxId + 1)
}

app.post('/api/persons', (request,response) =>{
  const body = request.body

   if (!body.name || !body.number) {
    return response.status(400).json({ 
      error: 'name or number is missing' 
    })
  }

  const existedPerson = persons.find(p => p.name.toLocaleLowerCase() === body.name.toLocaleLowerCase())

  if(existedPerson){
    return response.status(400).json({
      error: "already existed"
    })
  }

  const newPerson = {
    "name": body.name,
    "number": body.number,
    "id": generateId()
  }

  persons = persons.concat(newPerson)

  response.status(201).json(newPerson)
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () =>{
  console.log(`Phonebook Backend running on ${PORT}`)
})