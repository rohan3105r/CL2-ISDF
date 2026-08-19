var captchaText = document.getElementById("captchaText");
var captchaInput = document.getElementById("captchaInput");
var captchaForm = document.getElementById("captchaForm");
var refreshButton = document.getElementById("refreshButton");
var statusMessage = document.getElementById("statusMessage");
var attemptCount = document.getElementById("attemptCount");

var uppercaseCharacters = "ABCDEFGHJKLMNPQRSTUVWXYZ";
var lowercaseCharacters = "abcdefghjkmnpqrstuvwxyz";
var numberCharacters = "23456789";
var specialCharacters = "@$%&*";
var characters = uppercaseCharacters + lowercaseCharacters + numberCharacters + specialCharacters;
var currentCaptcha = "";
var attempts = 0;

function generateCaptcha() {
	var captchaCharacters = [
		getRandomCharacter(uppercaseCharacters),
		getRandomCharacter(lowercaseCharacters),
		getRandomCharacter(numberCharacters),
		getRandomCharacter(specialCharacters)
	];

	while (captchaCharacters.length < 6) {
		captchaCharacters.push(getRandomCharacter(characters));
	}

	currentCaptcha = captchaCharacters.sort(function () {
		return Math.random() - 0.5;
	}).join("");

	captchaText.textContent = currentCaptcha;
	captchaInput.value = "";
}

function getRandomCharacter(characterSet) {
	var randomNumber = Math.floor(Math.random() * characterSet.length);
	return characterSet[randomNumber];
}

function showMessage(message, className) {
	statusMessage.textContent = message;
	statusMessage.className = "status " + className;
}

captchaForm.addEventListener("submit", function (event) {
	event.preventDefault();
	attempts++;
	attemptCount.textContent = attempts;

	var answer = captchaInput.value.trim();

	if (answer === "") {
		showMessage("Please enter the CAPTCHA.", "error");
		return;
	}

	// Compare case-insensitively so lowercase input is accepted
	if (answer.toLowerCase() === currentCaptcha.toLowerCase()) {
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
