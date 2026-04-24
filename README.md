# Opción 1: Guardar en GitHub (Recomendada)
En la interfaz de Emergent, busca el botón "Push to GitHub" o "Save to GitHub" en la barra superior del editor
Conecta tu cuenta de GitHub si no lo has hecho
Selecciona crear un nuevo repositorio o usar uno existente
Se subirá toda la estructura del proyecto (/app/backend/, /app/frontend/, etc.)
Luego en tu máquina local:
git clone https://github.com/TU_USUARIO/rifas-seguras.git
cd rifas-seguras
Opción 2: Descarga directa como ZIP
En la interfaz de Emergent, busca la opción "Download Code" o "Export" en el menú del proyecto
Se descargará un archivo .zip con toda la estructura del proyecto
Descomprime y abre en tu editor favorito
Para correr localmente después de descargar:
Backend:

cd backend
python -m venv venv
source venv/bin/activate        # Linux/Mac
pip install -r requirements.txt
# Edita .env con tu MONGO_URL local y claves reales
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
Frontend:

cd frontend
yarn install
# Edita .env → REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
MongoDB:

# Asegúrate de tener MongoDB corriendo en localhost:27017
mongod --dbpath /data/db
Archivos .env que necesitas configurar para producción:
Variable	Archivo	Dónde obtenerla
STRIPE_API_KEY	backend/.env	dashboard.stripe.com/apikeys
SENDGRID_API_KEY	backend/.env	app.sendgrid.com/settings/api_keys
JWT_SECRET	backend/.env	Genera uno nuevo: openssl rand -hex 32
MONGO_URL	backend/.env	Tu MongoDB Atlas o local
REACT_APP_BACKEND_URL	frontend/.env	Tu dominio de producción
