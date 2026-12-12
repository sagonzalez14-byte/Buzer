# Buzzer

Pantalla negra que se pone verde en el celu del primero que toca. Sala compartida por código, sin cuentas.

## Probar en tu compu / red local
1. Instalá Node 18 o más nuevo.
2. En esta carpeta: `npm install` y después `npm start`.
3. Abrí http://localhost:3000. Desde los celulares (mismo wifi) usá `http://IP-DE-TU-COMPU:3000`.
   Ojo: sin https algunos celus pueden restringir el sonido; en producción con https anda bien.

## Publicarlo gratis en Render
1. Subí esta carpeta a un repositorio de GitHub.
2. En render.com: **New → Web Service**, elegí el repo.
3. Build Command: `npm install` — Start Command: `npm start`. Plan **Free**.
4. Cuando termine, Render te da una URL tipo `https://buzzer-xxxx.onrender.com`.
5. Pasales a los jugadores `https://buzzer-xxxx.onrender.com/#ABCD` (ABCD = código de sala).

Nota: el plan gratis se duerme tras ~15 min sin uso y tarda ~30 s en despertar. Abrí la URL un rato antes de jugar.
Railway, Fly.io o cualquier hosting con Node y WebSocket también sirven; el servidor usa la variable `PORT`.
