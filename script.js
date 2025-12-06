var basePrice = 3;
var prices = { lettuce: 0.5, bacon: 0.7, cheese: 0.4, meat: 1.3 };
var state = { lettuce: 0, bacon: 0, cheese: 0, meat: 0 };

function updatePrice() {
    var total = basePrice;
    for (var k in state) {
        total += state[k] * prices[k];
    }
    var el = document.getElementById("price");
    if (el) el.textContent = "$" + total.toFixed(2);
}

function updateNoIngredients() {
    var el = document.querySelector(".no-ingredients");
    if (!el) return;
    var any = false;
    for (var p in state) {
        if (state[p] > 0) { any = true; break; }
    }
    if (any) el.style.display = "none"; else el.style.display = "block";
}

function updateCounts() {
    var controls = document.querySelectorAll(".control");
    for (var i = 0; i < controls.length; i++) {
        var c = controls[i];
        var type = c.getAttribute("data-ingredient");
        if (!type) continue;
        var span = c.querySelector(".count");
        if (!span) {
            span = document.createElement("span");
            span.className = "count";
            span.style.margin = "0 8px";
            var lessBtn = c.querySelector(".less");
            if (lessBtn && lessBtn.parentNode) lessBtn.parentNode.insertBefore(span, lessBtn.nextSibling);
        }
        span.textContent = "x " + state[type];
    }
}

function totalBill() {
    var t = basePrice;
    for (var k in state) t += state[k] * prices[k];
    return t;
}

function buildBillHtml() {
    var html = "<p>Base Price: $" + basePrice.toFixed(2) + "</p>";
    var any = false;
    for (var k in state) {
        if (state[k] > 0) {
            any = true;
            html += "<p>" + k + " (" + state[k] + " × $" + prices[k] + ") = $" + (state[k] * prices[k]).toFixed(2) + "</p>";
        }
    }
    if (!any) html += "<p style='color:#666'>No extra ingredients added.</p>";
    html += "<hr><p><strong>Total: $" + totalBill().toFixed(2) + "</strong></p>";
    return html;
}

function showBill() {
    var overlay = document.getElementById("billOverlay");
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "billOverlay";
        overlay.style.position = "fixed";
        overlay.style.top = "0";
        overlay.style.left = "0";
        overlay.style.width = "100%";
        overlay.style.height = "100%";
        overlay.style.display = "flex";
        overlay.style.justifyContent = "center";
        overlay.style.alignItems = "center";
        overlay.style.background = "rgba(0,0,0,0.5)";
        var box = document.createElement("div");
        box.className = "bill-modal";
        box.style.background = "#f8f5f0";
        box.style.padding = "18px";
        box.style.borderRadius = "10px";
        box.style.width = "320px";
        box.style.maxWidth = "92%";
        var title = document.createElement("h3");
        title.style.margin = "0 0 8px 0";
        title.textContent = "Your Bill";
        var content = document.createElement("div");
        content.id = "billContent";
        var actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.justifyContent = "flex-end";
        actions.style.gap = "8px";
        actions.style.marginTop = "12px";
        var confirm = document.createElement("button");
        confirm.id = "confirm";
        confirm.textContent = "Confirm";
        var cancel = document.createElement("button");
        cancel.id = "cancel";
        cancel.textContent = "Cancel";
        actions.appendChild(confirm);
        actions.appendChild(cancel);
        box.appendChild(title);
        box.appendChild(content);
        box.appendChild(actions);
        overlay.appendChild(box);
        document.body.appendChild(overlay);
        cancel.onclick = function () { overlay.style.display = "none"; };
        confirm.onclick = function () {
            alert("Order Confirmed! Total: $" + totalBill().toFixed(2));
            overlay.style.display = "none";
        };
    }
    var contentEl = document.getElementById("billContent");
    if (contentEl) contentEl.innerHTML = buildBillHtml();
    overlay.style.display = "flex";
}

document.addEventListener("DOMContentLoaded", function () {

    var controls = document.querySelector(".controls");
    var burger = document.querySelector(".burger");
    var breadTop = document.querySelector(".bread-top");
    var breadBottom = document.querySelector(".bread-bottom");
    var orderBtn = document.getElementById("orderBtn");

    if (controls) {
        controls.addEventListener("click", function (e) {
            var target = e.target;
            while (target && target.nodeName !== "BUTTON") {
                target = target.parentNode;
            }
            if (!target) return;
            var control = target;
            while (control && !control.classList.contains("control")) {
                control = control.parentNode;
            }
            if (!control) return;
            var type = control.getAttribute("data-ingredient");
            if (!type) return;
            if (target.classList.contains("more")) {
                state[type] = (state[type] || 0) + 1;
                if (burger && breadBottom) {
                    var layer = document.createElement("div");
                    layer.className = "ingredient-layer " + type;
                    layer.setAttribute("data-ingredient", type);
                    burger.insertBefore(layer, breadBottom);
                }
            } else if (target.classList.contains("less") && state[type] > 0) {
                state[type] = state[type] - 1;
                if (burger && breadTop && breadBottom) {
                    var children = [];
                    for (var i = 0; i < burger.children.length; i++) children.push(burger.children[i]);
                    var start = -1;
                    var end = -1;
                    for (var j = 0; j < children.length; j++) {
                        if (children[j] === breadTop) start = j;
                        if (children[j] === breadBottom) { end = j; break; }
                    }
                    for (var m = start + 1; m < end; m++) {
                        var el = children[m];
                        if (el && el.getAttribute && el.getAttribute("data-ingredient") === type) {
                            el.parentNode.removeChild(el);
                            break;
                        }
                    }
                }
            }
            updatePrice();
            updateNoIngredients();
            updateCounts();
        });
    }

    if (orderBtn) {
        var hasOnclick = orderBtn.getAttribute("onclick");
        var text = (orderBtn.textContent || "").toLowerCase();
        if (!hasOnclick && text.indexOf("order") !== -1) {
            orderBtn.onclick = function (e) { e.preventDefault(); showBill(); };
        } else {
            if (orderBtn.onclick) orderBtn.onclick = null;
        }
    }

    updatePrice();
    updateNoIngredients();
    updateCounts();

    if (document.getElementById("signupForm")) {
        function isValidEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }
        function loadUsers() {
            var raw = localStorage.getItem("users");
            if (!raw) return {};
            try { return JSON.parse(raw); } catch (e) { return {}; }
        }
        function saveUsers(users) {
            localStorage.setItem("users", JSON.stringify(users));
        }
        function showMessage(el, text, isError) {
            if (!el) return;
            el.textContent = text;
            el.style.color = isError ? "red" : "green";
        }
        var form = document.getElementById("signupForm");
        var emailInput = document.getElementById("signupEmail");
        var passInput = document.getElementById("signupPassword");
        var msg = document.getElementById("signupMessage");
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            var email = (emailInput.value || "").trim().toLowerCase();
            var pass = (passInput.value || "").trim();
            if (!email || !pass) { showMessage(msg, "Enter email and password.", true); return; }
            if (!isValidEmail(email)) { showMessage(msg, "Enter a valid email address.", true); return; }
            var users = loadUsers();
            if (users[email]) { showMessage(msg, "This email is already registered. Please login.", true); return; }
            users[email] = { password: pass };
            saveUsers(users);
            showMessage(msg, "Account created. You can now sign in.", false);
            emailInput.value = "";
            passInput.value = "";
        });
    }

    if (document.getElementById("loginForm")) {
        function loadUsersSimple() {
            var raw = localStorage.getItem("users");
            if (!raw) return {};
            try { return JSON.parse(raw); } catch (e) { return {}; }
        }
        function showMessageSimple(el, text, isError) {
            if (!el) return;
            el.textContent = text;
            el.style.color = isError ? "red" : "green";
        }
        var loginForm = document.getElementById("loginForm");
        var loginEmail = document.getElementById("loginEmail");
        var loginPassword = document.getElementById("loginPassword");
        var loginMessage = document.getElementById("loginMessage");
        loginForm.addEventListener("submit", function (e) {
            e.preventDefault();
            var email = (loginEmail.value || "").trim().toLowerCase();
            var pass = (loginPassword.value || "").trim();
            if (!email || !pass) { showMessageSimple(loginMessage, "Enter email and password.", true); return; }
            var users = loadUsersSimple();
            if (!users[email]) { showMessageSimple(loginMessage, "Invalid email or password.", true); return; }
            var stored = users[email].password;
            if (stored === pass) {
                showMessageSimple(loginMessage, "Login successful. Redirecting...", false);
                localStorage.setItem("currentUser", email);
                setTimeout(function () { window.location.href = "index2.html"; }, 700);
            } else {
                showMessageSimple(loginMessage, "Invalid email or password.", true);
            }
        });
    }

    var logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function (e) {
            e.preventDefault();
            localStorage.removeItem("currentUser");
            window.location.href = "index.html";
        });
    }

});
