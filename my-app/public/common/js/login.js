// 이미 로그인 상태면 대시보드로 이동
if (localStorage.getItem("token")) {
  window.location.href = "/dashboard.html";
}

const form = document.getElementById("login-form");
const alertBox = document.getElementById("alert-box");
const submitBtn = document.getElementById("submit-btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  alertBox.classList.add("d-none");
  submitBtn.disabled = true;
  submitBtn.textContent = "로그인 중...";

  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      alertBox.textContent = data.error || "로그인에 실패했습니다.";
      alertBox.classList.remove("d-none");
      return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location.href = "/dashboard.html";
  } catch (_err) {
    alertBox.textContent = "서버 연결에 실패했습니다.";
    alertBox.classList.remove("d-none");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "로그인";
  }
});
