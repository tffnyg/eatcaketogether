//Require express module and create an app object
let express = require('express');
const http = require('http');
const { Server } = require('socket.io');

let app = express();
const server = http.createServer(app);
const io = new Server(server);

//Define routes

app.use('/', express.static('public')); //serve public folder

// app.get('/', (request, response)=> {
//     response.send("Hello");
// });

app.get('/about', (request, response) => {
    response.send("this is an about page");
});

//Tell where the server should listen
// app.listen(3000, ()=> {
//     console.log("app is listening at localhost:3000");
// });

// mathura's code above ^

// Socket.io connection test
io.on('connection', (socket) => {
    console.log('a cake eater connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('a cake eater left:', socket.id);
    });
});

server.listen(3000, () => {
    console.log("app is listening at localhost:3000");
});