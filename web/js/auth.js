/**
 * auth.js — نظام تسجيل الدخول + شاشة الترحيب
 * IFE DAHBY — ANCFCC PRO Suite
 */

/* ─── بيانات اعتماد المستخدمين (يمكن تعديلها) ─── */
const AUTH_USERS = [
    { username: "DAHBY",     password: "ABDE20815",  displayName: "DAHBY" },
];

const SESSION_KEY = "ancfcc_auth_session";
const SPLASH_DURATION = 2900; /* ms */

/* ─── التحقق من الجلسة ─── */
function isLoggedIn() {
    try {
        const s = sessionStorage.getItem(SESSION_KEY);
        if (!s) return false;
        const data = JSON.parse(s);
        return !!(data && data.loggedIn && data.displayName);
    } catch { return false; }
}

function getCurrentUser() {
    try {
        const s = sessionStorage.getItem(SESSION_KEY);
        return s ? JSON.parse(s) : null;
    } catch { return null; }
}

function doLogin(username, password) {
    const u = AUTH_USERS.find(
        x => x.username.toLowerCase() === username.trim().toLowerCase()
              && x.password === password
    );
    if (u) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
            loggedIn: true,
            displayName: u.displayName,
            username: u.username,
            ts: Date.now()
        }));
        return { ok: true, displayName: u.displayName };
    }
    return { ok: false };
}

function doLogout() {
    sessionStorage.removeItem(SESSION_KEY);
    location.reload();
}

/* ─── عرض شاشة الترحيب ─── */
function showSplash(onDone) {
    const splash = document.getElementById("splashScreen");
    if (!splash) { onDone && onDone(); return; }

    splash.style.display = "flex";
    splash.style.opacity = "1";
    splash.style.transform = "none";
    splash.classList.remove("hiding");

    setTimeout(() => {
        splash.classList.add("hiding");
        splash.addEventListener("transitionend", () => {
            splash.style.display = "none";
            onDone && onDone();
        }, { once: true });
    }, SPLASH_DURATION);
}

/* ─── إظهار صفحة تسجيل الدخول ─── */
function showLoginScreen() {
    const screen = document.getElementById("loginScreen");
    if (screen) {
        screen.style.display = "flex";
        screen.style.opacity = "1";
        screen.style.transform = "none";
        screen.classList.remove("hiding");
    }
}

function hideLoginScreen(onDone) {
    const screen = document.getElementById("loginScreen");
    if (!screen) { onDone && onDone(); return; }
    screen.classList.add("hiding");
    screen.addEventListener("transitionend", () => {
        screen.style.display = "none";
        onDone && onDone();
    }, { once: true });
}

/* ─── معالج ضغطة زر تسجيل الدخول ─── */
function handleLoginSubmit() {
    const userInput = document.getElementById("loginUsername");
    const passInput = document.getElementById("loginPassword");
    const errDiv    = document.getElementById("loginError");
    const btn       = document.getElementById("loginSubmitBtn");

    const username = (userInput?.value || "").trim();
    const password = (passInput?.value || "").trim();

    /* مسح الخطأ القديم */
    if (errDiv) errDiv.classList.remove("visible");

    if (!username || !password) {
        showLoginError("يرجى إدخال اسم المستخدم وكلمة المرور.");
        return;
    }

    /* محاكاة تأخير بسيط */
    if (btn) btn.classList.add("loading");
    setTimeout(() => {
        const result = doLogin(username, password);
        if (btn) btn.classList.remove("loading");
        if (result.ok) {
            /* نجح الدخول: أخفِ شاشة الدخول ثم أظهر الترحيب */
            hideLoginScreen(() => {
                updateUserBadge(result.displayName);
                showSplash(null);
            });
        } else {
            /* فشل */
            if (passInput) { passInput.value = ""; passInput.focus(); }
            showLoginError("اسم المستخدم أو كلمة المرور غير صحيحة.");
        }
    }, 600);
}

function showLoginError(msg) {
    const errDiv = document.getElementById("loginError");
    if (!errDiv) return;
    errDiv.querySelector("span").textContent = msg;
    errDiv.classList.add("visible");
    errDiv.animate([
        { transform: "translateX(6px)" },
        { transform: "translateX(-6px)" },
        { transform: "translateX(4px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(0)" }
    ], { duration: 350 });
}

/* ─── تحديث اسم المستخدم في الهيدر ─── */
function updateUserBadge(displayName) {
    const badge = document.getElementById("userBadge");
    const nameEl = document.getElementById("userBadgeName");
    if (badge)  badge.style.display = "flex";
    if (nameEl) nameEl.textContent  = displayName;
}

/* ─── تبديل إظهار/إخفاء كلمة المرور ─── */
function togglePasswordVisibility() {
    const input = document.getElementById("loginPassword");
    const icon  = document.getElementById("pwdToggleIcon");
    if (!input) return;
    if (input.type === "password") {
        input.type = "text";
        if (icon) { icon.classList.remove("fa-eye"); icon.classList.add("fa-eye-slash"); }
    } else {
        input.type = "password";
        if (icon) { icon.classList.remove("fa-eye-slash"); icon.classList.add("fa-eye"); }
    }
}

/* ─── Enter key in login form ─── */
function initLoginKeyboard() {
    const inputs = document.querySelectorAll("#loginUsername, #loginPassword");
    inputs.forEach(inp => {
        inp.addEventListener("keydown", e => {
            if (e.key === "Enter") handleLoginSubmit();
        });
    });
}

/* ─── تحديث بطاقة الشعار الكبيرة (popup) ─── */
function mountLogoFx() {
    const logo = document.querySelector(".logo");
    if (!logo) return;

    /* إزالة popup القديم إن وُجد */
    const old = document.getElementById("logoFx");
    if (old) old.remove();

    const fx = document.createElement("div");
    fx.id = "logoFx";
    fx.className = "logo-fx";
    fx.innerHTML = `
      <div class="logo-fx-card">
        <div class="logo-fx-rings"><span></span><span></span><span></span></div>
        <svg class="logo-fx-svg" viewBox="0 0 320 80" xmlns="http://www.w3.org/2000/svg" direction="ltr" overflow="visible">
          <defs>
            <linearGradient id="fxlg1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="100%" stop-color="#a78bfa"/>
            </linearGradient>
            <linearGradient id="fxlg2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="45%" stop-color="#79b8ff"/>
              <stop offset="100%" stop-color="#a78bfa"/>
            </linearGradient>
            <filter id="fxglow">
              <feGaussianBlur stdDeviation="3" result="blur"/>
              <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <polygon points="40,4 68,40 40,76 12,40" fill="none" stroke="url(#fxlg1)" stroke-width="2.5" filter="url(#fxglow)"/>
          <polygon points="40,16 58,40 40,64 22,40" fill="rgba(59,142,243,0.1)" stroke="rgba(56,189,248,0.35)" stroke-width="1.5"/>
          <polygon points="40,26 52,40 40,54 28,40" fill="rgba(56,189,248,0.2)" stroke="none"/>
          <text x="40" y="50" text-anchor="middle" font-family="'Segoe UI',system-ui,sans-serif" font-size="26" font-weight="900" fill="url(#fxlg1)" filter="url(#fxglow)">D</text>
          <line x1="88" y1="10" x2="88" y2="70" stroke="rgba(59,142,243,0.3)" stroke-width="1"/>
          <text x="102" y="33" font-family="'Segoe UI',system-ui,sans-serif" font-size="13" font-weight="700" fill="rgba(56,189,248,0.8)" letter-spacing="9">IFE</text>
          <text x="100" y="64" font-family="'Segoe UI',system-ui,sans-serif" font-size="34" font-weight="900" fill="url(#fxlg2)" letter-spacing="3">DAHBY</text>
        </svg>
        <div class="logo-fx-title">ANCFCC PRO Suite</div>
        <div class="logo-fx-sub">منصة الإنهاء الطبوغرافي الاحترافية</div>
      </div>
    `;
    document.body.appendChild(fx);

    logo.style.cursor = "pointer";
    logo.addEventListener("click", () => {
        fx.classList.add("active");
    });
    fx.addEventListener("click", (e) => {
        if (e.target === fx) fx.classList.remove("active");
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") fx.classList.remove("active");
    });
}

/* ─── التشغيل الرئيسي ─── */
document.addEventListener("DOMContentLoaded", () => {
    initLoginKeyboard();
    mountLogoFx();

    if (isLoggedIn()) {
        /* المستخدم مسجّل مسبقاً: أخفِ شاشة الدخول فوراً ثم أظهر الترحيب */
        const loginScr = document.getElementById("loginScreen");
        if (loginScr) loginScr.style.display = "none";
        const user = getCurrentUser();
        if (user) updateUserBadge(user.displayName);
        showSplash(null);
    } else {
        /* لا جلسة: أخفِ شاشة الترحيب وأظهر تسجيل الدخول */
        const splash = document.getElementById("splashScreen");
        if (splash) splash.style.display = "none";
        showLoginScreen();
    }
});
