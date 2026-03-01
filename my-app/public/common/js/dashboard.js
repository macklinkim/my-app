const token = localStorage.getItem("token");
if (!token) {
  window.location.href = "/login.html";
}

const user = JSON.parse(localStorage.getItem("user") || "{}");
if (user.name) {
  document.getElementById("user-name").textContent = user.name;
  document.getElementById("user-avatar").textContent = user.name.charAt(0);
  document.getElementById("welcome-msg").textContent = `${user.name}님, 환영합니다!`;
}

fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
  .then((res) => {
    if (!res.ok) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login.html";
    }
  })
  .catch(() => {});

function logout() {
  fetch("/api/auth/logout", { method: "POST" }).finally(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login.html";
  });
}

document.getElementById("logout-btn-pc").addEventListener("click", logout);
document.getElementById("logout-btn-mobile").addEventListener("click", logout);
