const path = require('path')
const fs = require('fs')
require('dotenv').config({ path: path.join(__dirname, '..', '.env') })
const { Client } = require('pg')

// Busca la carpeta database dentro de backend o al lado de backend
const candidatas = [
  path.join(__dirname, '..', 'database'),
  path.join(__dirname, '..', '..', 'database'),
]
const carpeta = candidatas.find((ruta) => fs.existsSync(ruta))

const archivos = ['schema.sql', 'seed.sql']

const ejecutar = async () => {
  if (!process.env.DATABASE_URL) {
    console.error('✘ Falta DATABASE_URL en backend/.env')
    return
  }
  if (!carpeta) {
    console.error('✘ No encontré la carpeta database. Busqué en:\n', candidatas.join('\n '))
    return
  }
  console.log('Usando carpeta:', carpeta)

  const client = new Client({ connectionString: process.env.DATABASE_URL })

  try {
    await client.connect()
    console.log('✔ Conectado a la base de datos')

    for (const archivo of archivos) {
      const ruta = path.join(carpeta, archivo)
      if (!fs.existsSync(ruta)) {
        console.log(`- ${archivo} no existe, se omite`)
        continue
      }
      await client.query(fs.readFileSync(ruta, 'utf8'))
      console.log(`✔ ${archivo} ejecutado`)
    }
  } catch (err) {
    console.error('✘ Error:', err.message)
  } finally {
    await client.end()
  }
}

ejecutar()