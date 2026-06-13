import express from 'express';
import http from 'node:http'
import { matchRouter } from './routes/sports.js';
import { attachWebSocketServer } from './ws/server.js';

const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || '0.0.0.0';

const app = express();
const server = http.createServer(app)

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/matches', matchRouter)

app.get('/', (req, res) => {
	res.json('Hello from Express!');
});
const { broadcastMatchCreated } = attachWebSocketServer(server);
app.locals.broadcastMatchCreated = broadcastMatchCreated

server.listen(PORT, HOST, () => {
	const baseURL = HOST === '0.0.0.0' ? `http://localhost:${PORT}/` : `http://${HOST}:${PORT}`;
	console.log(`Server is running on ${baseURL}/`);
	console.log(`WebSocket Server is running on ${baseURL.replace('http', 'ws')}/ws`)
});

