const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const { AuthBusinessLogic, DetectorBusinessLogic } = require('../business/logic');

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 }
}));

app.set('view engine', 'html');
app.set('views', path.join(__dirname, '../../views'));

const authLogic = new AuthBusinessLogic();
const detectorLogic = new DetectorBusinessLogic();

function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

app.get('/', (req, res) => {
    if (req.session.userId) {
        res.redirect('/dashboard');
    } else {
        res.sendFile(path.join(__dirname, '../../views/home.html'));
    }
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '../../views/register.html'));
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    const result = await authLogic.register(username, password);
    
    if (result.success) {
        req.session.userId = result.user.user_id;
        req.session.username = result.user.username;
        res.redirect('/dashboard');
    } else {
        res.send(`<script>alert('${result.error}'); window.location='/register';</script>`);
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '../../views/login.html'));
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const result = await authLogic.login(username, password);
    
    if (result.success) {
        req.session.userId = result.user.user_id;
        req.session.username = result.user.username;
        res.redirect('/dashboard');
    } else {
        res.send(`<script>alert('${result.error}'); window.location='/login';</script>`);
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

app.get('/dashboard', requireAuth, async (req, res) => {
    res.sendFile(path.join(__dirname, '../../views/dashboard.html'));
});

app.get('/add-detector', requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, '../../views/add-detector.html'));
});

app.get('/api/detectors', requireAuth, async (req, res) => {
    const detectors = await detectorLogic.getUserDetectors(req.session.userId);
    res.json(detectors);
});

app.post('/api/detectors', requireAuth, async (req, res) => {
    const { location, type } = req.body;
    const result = await detectorLogic.addDetector(location, type, req.session.userId);
    res.json(result);
});

app.put('/api/detectors/:id/status', requireAuth, async (req, res) => {
    const result = await detectorLogic.toggleDetectorStatus(parseInt(req.params.id));
    res.json(result);
});

app.put('/api/detectors/:id/value', requireAuth, async (req, res) => {
    const { value } = req.body;
    const result = await detectorLogic.updateDetectorValue(parseInt(req.params.id), parseFloat(value));
    res.json(result);
});

app.delete('/api/detectors/:id', requireAuth, async (req, res) => {
    const result = await detectorLogic.deleteDetector(parseInt(req.params.id), req.session.userId);
    res.json(result);
});

function startServer() {
    app.listen(PORT, () => {
        console.log(`Сервер запущен на http://localhost:${PORT}`);
    });
}

module.exports = { startServer };