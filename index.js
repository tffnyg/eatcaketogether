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
let currentFlavour = 'strawberry';
let currentBite = 0;
const MAX_BITES = 13;
// let userCounter = 0; - no longer needed since custom usernames are being added 
const activeUsers = new Map();  // maps users into a table dataset

const joinPrompts = ['is feeling peckish', 'wants cake', 'has sat at the table'];

// Socket.io connection 
io.on('connection', (socket) => {
    console.log('a cake eater connected:', socket.id); // terminal
    //cake counter
    checkDailyReset();

    //online user counter
    //userCounter++;
    let userName = null;
    //activeUsers.set(socket.id, { name: userName });
    socket.emit('initState', { currentFlavour, currentBite, cakesEatenToday });
    //io.emit('playerCount', activeUsers.size);
    //const prompt = (joinPrompts[Math.floor(Math.random() * joinPrompts.length)]);
    //io.emit('logEntry', userName + ' ' + prompt);

    //broadcast bite sequence 
    socket.on('takeBite', () => {
        if (currentBite < MAX_BITES) {
            currentBite++;
            io.emit('cakeBitten', { currentBite });

            //cake counter -- full cake eaten 
            if (currentBite === MAX_BITES) {
                checkDailyReset();
                cakesEatenToday++;
                io.emit('cakesTodayUpdate', cakesEatenToday);
            }
        }
    });

    //UserName Input Popup 
    socket.on('joinTable', (rawName) => {
        if (activeUsers.has(socket.id)) {
            return;
        };
        userName = (typeof rawName === 'string' ? rawName.trim().slice(0, 16) : '') || 'cake lover';
        activeUsers.set(socket.id, { name: userName });
        io.emit('playerCount', activeUsers.size);
        const prompt = joinPrompts[Math.floor(Math.random() * joinPrompts.length)];
        io.emit('logEntry', userName + ' ' + prompt); //GEMINI
    })

    //change flavour for everyone
    socket.on('changeFlavour', ({ flavour }) => {
        currentFlavour = flavour;
        currentBite = 0;
        io.emit('cakeReset', { currentFlavour, currentBite });
        io.emit('logEntry', userName + ' got a new slice of cake!');
    })

    //cursor coordinates
    socket.on('cursorMove', ({ x, y }) => {
        if (!activeUsers.has(socket.id)) {
            return;
        } // if no userid, cursor coordinates is not projected
        socket.broadcast.emit('remoteCursor', { id: socket.id, name: userName, x, y });
    })

    socket.on('disconnect', () => {
        console.log('a cake eater left:', socket.id);
        if (activeUsers.delete(socket.id)) {
            io.emit('playerCount', activeUsers.size);
            io.emit('cursorRemove', socket.id);
        };
    });
});

// server.listen(3000, () => {
//     console.log("app is listening at localhost:3000");
// });

//Pass A, Mulitplayer State - end - 

// for render hosting 
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`app is listening at port ${PORT}`);
});

// --------------------Cakes Eaten Today Counter 

function getTodayString() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
}

let cakesEatenToday = 0;
let lastResetDate = getTodayString();

function checkDailyReset() {
    let today = getTodayString();
    if (lastResetDate !== today) {
        cakesEatenToday = 0;
        lastResetDate = today;
    }
};


