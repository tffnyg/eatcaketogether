// EAT CAKE TOGETHER 
// Connections Lab Final Project 
// Tiffany S. 

// Intialize Express & Socket io ----------
//Require express module and create an app object
let express = require('express');
const http = require('http');
const { Server } = require('socket.io');

let app = express();
const server = http.createServer(app);
const io = new Server(server);

//Define routes
app.use('/', express.static('public')); //serve public folder

app.get('/about', (request, response) => {
    response.send("this is an about page");
});

// --- mathura's code above ^


let currentFlavour = 'strawberry'; //default cake
let currentBite = 0;
const MAX_BITES = 13;
const activeUsers = new Map();  // maps users into a table dataset

const joinPrompts = ['is feeling peckish', 'wants cake', 'has sat at the table'];

// ------------- SOCKET IO CONNECTION ---------------
// GEMINI⭐ Guidance Throughout 

io.on('connection', (socket) => {
    console.log('a cake eater connected:', socket.id); // terminal
    //--- cake counter
    checkDailyReset();

    //--- online user counter
    let userName = null;
    socket.emit('initState', { currentFlavour, currentBite, cakesEatenToday });

    //---broadcast bite sequence 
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

    //--- UserName Input Popup 
    socket.on('joinTable', (rawName) => {
        if (activeUsers.has(socket.id)) {
            return;
        };
        userName = (typeof rawName === 'string' ? rawName.trim().slice(0, 16) : '') || 'cake lover';
        activeUsers.set(socket.id, { name: userName });
        io.emit('playerCount', activeUsers.size);
        const prompt = joinPrompts[Math.floor(Math.random() * joinPrompts.length)];
        io.emit('logEntry', userName + ' ' + prompt); //GEMINI⭐
    })

    //--- change flavour for everyone
    socket.on('changeFlavour', ({ flavour }) => {
        currentFlavour = flavour;
        currentBite = 0;
        io.emit('cakeReset', { currentFlavour, currentBite });
        io.emit('logEntry', (userName || 'Someone') + ' got a new slice of cake!');
    })

    //--- cursor coordinates
    socket.on('cursorMove', ({ x, y }) => {
        if (!activeUsers.has(socket.id)) {
            return;
        } // if no userid, cursor coordinates is not projected
        socket.volatile.broadcast.emit('remoteCursor', { id: socket.id, name: userName, x, y }); //swap to .volatile
    })

    socket.on('disconnect', () => {
        console.log('a cake eater left:', socket.id);
        if (activeUsers.delete(socket.id)) {
            io.emit('playerCount', activeUsers.size);
            io.emit('cursorRemove', socket.id);
        };
    });
});


// --- for render hosting 
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`app is listening at port ${PORT}`);
});

// -------------------- Cakes Eaten Today Counter 

function getTodayString() {
    return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Toronto' });
};

let cakesEatenToday = 0;
let lastResetDate = getTodayString();

function checkDailyReset() {
    let today = getTodayString();
    if (lastResetDate !== today) {
        cakesEatenToday = 0;
        lastResetDate = today;
    }
}; //end of day reset


