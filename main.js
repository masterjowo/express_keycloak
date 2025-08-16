const express = require('express');
const session = require('express-session');
const passport = require('passport');
const OAuth2Strategy = require('passport-oauth2');

const app = express();

// === KONFIGURASI KYCLOK ===
// ganti sesuai dokumentasi resmi KYCLOK
const KYClokConfig = {
    authorizationURL: 'https://kyclok.com/oauth2/authorize',
    tokenURL: 'https://kyclok.com/oauth2/token',
    clientID: 'CLIENT_ID_KYCLOK',
    clientSecret: 'CLIENT_SECRET_KYCLOK',
    callbackURL: 'http://localhost:3000/callback'
};

// === SESSION SETUP ===
app.use(session({
    secret: 'rahasia_super',
    resave: false,
    saveUninitialized: true
}));

app.use(passport.initialize());
app.use(passport.session());

// === STRATEGY OAUTH2 ===
passport.use(new OAuth2Strategy(KYClokConfig,
    function (accessToken, refreshToken, profile, done) {
        // biasanya di sini kita ambil data user dari API userinfo KYCLOK
        const user = { accessToken };
        return done(null, user);
    }
));

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// === MIDDLEWARE UNTUK CEK LOGIN ===
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/login');
}

// === ROUTES ===
app.get('/', (req, res) => {
    res.send('<a href="/login">Login dengan KYCLOK</a>');
});

// mulai login flow
app.get('/login', passport.authenticate('oauth2'));

// callback dari KYCLOK
app.get('/callback',
    passport.authenticate('oauth2', { failureRedirect: '/login' }),
    (req, res) => {
        res.redirect('/profile');
    }
);

// route yang dilindungi middleware
app.get('/profile', ensureAuthenticated, (req, res) => {
    res.send(`
    <h1>Halo, anda berhasil login!</h1>
    <p>Access Token: ${req.user.accessToken}</p>
    <a href="/logout">Logout</a>
  `);
});

// contoh API terproteksi
app.get('/api/data', ensureAuthenticated, (req, res) => {
    res.json({
        message: 'Ini data rahasia hanya untuk user yang sudah login',
        token: req.user.accessToken
    });
});

// logout
app.get('/logout', (req, res, next) => {
    req.logout(err => {
        if (err) { return next(err); }
        res.redirect('/');
    });
});

// === START SERVER ===
app.listen(3000, () => {
    console.log('Server jalan di http://localhost:3000');
});
