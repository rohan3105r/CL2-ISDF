var captchaText = document.getElementById("captchaText");
var captchaInput = document.getElementById("captchaInput");
var captchaForm = document.getElementById("captchaForm");
var refreshButton = document.getElementById("refreshButton");
var statusMessage = document.getElementById("statusMessage");
var attemptCount = document.getElementById("attemptCount");

var characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var currentCaptcha = "";
var attempts = 0;

function generateCaptcha() {
	currentCaptcha = "";

	for (var i = 0; i < 6; i++) {
		var randomNumber = Math.floor(Math.random() * characters.length);
		currentCaptcha += characters[randomNumber];
	}

	captchaText.textContent = currentCaptcha;
	captchaInput.value = "";
}

function showMessage(message, className) {
	statusMessage.textContent = message;
	statusMessage.className = "status " + className;
}

captchaForm.addEventListener("submit", function (event) {
	event.preventDefault();
	attempts++;
	attemptCount.textContent = attempts;

	var answer = captchaInput.value.toUpperCase().trim();

	if (answer === "") {
		showMessage("Please enter the CAPTCHA.", "error");
		return;
	}

	if (answer === currentCaptcha) {
		showMessage("Correct! A new CAPTCHA was created.", "success");
		generateCaptcha();
	} else {
		showMessage("Incorrect. Please try again.", "error");
	}
});

refreshButton.addEventListener("click", function () {
	generateCaptcha();
	showMessage("New CAPTCHA created.", "success");
});

generateCaptcha();
