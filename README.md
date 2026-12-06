

Alimenta y Comparte

Sistema web para gestionar donaciones de alimentos, inventario y entregas a familias beneficiarias.

Tecnologías utilizadas

Frontend: React + Vite.

Backend: Node.js + Express.

Base de datos: PostgreSQL.

Requisitos previos

Antes de ejecutar el proyecto, necesitas tener instalado:

Node.js (versión LTS recomendada).

npm (incluido con Node.js).

Git.

1. Descargar el proyecto

Clonar el repositorio:

git clone https://github.com/CTjose-glitch/sigba-banco-alimentos.git

Ingresar al directorio del proyecto:

cd alimenta-y-comparte

2. Configurar el Backend

Ingresar al directorio:

cd backend

Instalar las dependencias:

npm install

Configurar variables de entorno

Copiar el archivo .env.example y crear una copia llamada .env.

En Windows:

copy .env.example .env

Abrir el archivo .env y completar las variables de entorno necesarias para la conexión a la base de datos y la configuración del servidor.

Iniciar el Backend

npm run dev

Mantener esta terminal abierta mientras se utiliza el sistema.

3. Configurar el Frontend

Abrir una segunda terminal y regresar al directorio principal del proyecto.

Ingresar al directorio:

cd frontend

Instalar las dependencias:

npm install

Iniciar el Frontend

npm run dev

Vite proporcionará una dirección local para acceder a la aplicación, normalmente:

http://localhost:5173

4. Ejecución del proyecto

Para utilizar el sistema correctamente:

Iniciar el Backend.

Iniciar el Frontend en una segunda terminal.

Acceder a la dirección local proporcionada por Vite.

Importante: ambos servidores deben permanecer ejecutándose mientras se utiliza el sistema.


