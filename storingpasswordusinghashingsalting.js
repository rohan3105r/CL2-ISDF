const STORAGE_KEY = "passwordCredential";
const PBKDF2_ITERATIONS = 600000;
const HASH_LENGTH = 256;

const passwordForm = document.getElementById("password-form");
const passwordInput = document.getElementById("password");
const verifyButton = document.getElementById("verify-password");
const statusMessage = document.getElementById("storage-status");
const credentialDetails = document.getElementById("credential-details");
const saltValue = document.getElementById("salt-value");
const hashValue = document.getElementById("hash-value");
const strengthLevel = document.getElementById("strength-level");
const strengthProgress = document.getElementById("strength-progress");
const strengthMessage = document.getElementById("strength-message");
const showPassword = document.getElementById("show-password");

function bytesToBase64(bytes) {
	let binary = "";
	bytes.forEach((byte) => {
		binary += String.fromCharCode(byte);
	});
	return btoa(binary);
}

function base64ToBytes(value) {
	return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
}

async function derivePasswordHash(password, salt) {
	const passwordBytes = new TextEncoder().encode(password);
	const keyMaterial = await crypto.subtle.importKey(
		"raw",
		passwordBytes,
		{ name: "PBKDF2" },
		false,
		["deriveBits"]
	);

	const derivedBits = await crypto.subtle.deriveBits(
		{
			name: "PBKDF2",
			salt,
			iterations: PBKDF2_ITERATIONS,
			hash: "SHA-256"
		},
		keyMaterial,
		HASH_LENGTH
	);

	return new Uint8Array(derivedBits);
}

function hashesMatch(left, right) {
	if (left.length !== right.length) {
		return false;
	}

	let difference = 0;
	for (let index = 0; index < left.length; index += 1) {
		difference |= left[index] ^ right[index];
	}
	return difference === 0;
}

function showStoredCredential(credential) {
	saltValue.value = credential.salt;
	hashValue.value = credential.hash;
	credentialDetails.hidden = false;
}

function updateStrengthAnalysis(password) {
	const checks = [
		password.length >= 8,
		/[a-z]/.test(password),
		/[A-Z]/.test(password),
		/[0-9]/.test(password),
		/[^A-Za-z0-9]/.test(password)
	];
	const score = checks.filter(Boolean).length;
	const levels = ["Not entered", "Very weak", "Weak", "Fair", "Strong", "Very strong"];
	const messages = [
		"Use 8 or more characters with different character types.",
		"Add more characters and variety.",
		"Try adding uppercase letters, numbers, or symbols.",
		"A little more variety will make this stronger.",
		"Good password structure.",
		"Excellent password structure."
	];
	const colors = ["#d16b3f", "#d16b3f", "#d16b3f", "#d19a3f", "#3f8b72", "#176b87"];

	strengthLevel.textContent = levels[score];
	strengthProgress.style.width = `${score * 20}%`;
	strengthProgress.style.backgroundColor = colors[score];
	strengthMessage.textContent = messages[score];
}

passwordInput.addEventListener("input", () => updateStrengthAnalysis(passwordInput.value));

showPassword.addEventListener("change", () => {
	passwordInput.type = showPassword.checked ? "text" : "password";
});

passwordForm.addEventListener("submit", async (event) => {
	event.preventDefault();
	const password = passwordInput.value;
	const salt = crypto.getRandomValues(new Uint8Array(16));

	try {
		const hash = await derivePasswordHash(password, salt);
		const credential = {
			algorithm: "PBKDF2-SHA-256",
			iterations: PBKDF2_ITERATIONS,
			salt: bytesToBase64(salt),
			hash: bytesToBase64(hash)
		};
		localStorage.setItem(STORAGE_KEY, JSON.stringify(credential));
		showStoredCredential(credential);
		passwordInput.value = "";
		updateStrengthAnalysis("");
		statusMessage.textContent = "Saved. Your original password was not stored.";
	} catch (error) {
		statusMessage.textContent = "Could not store the password securely in this browser.";
		console.error(error);
	}
});

const existingCredential = localStorage.getItem(STORAGE_KEY);
if (existingCredential) {
	try {
		showStoredCredential(JSON.parse(existingCredential));
	} catch (error) {
		localStorage.removeItem(STORAGE_KEY);
	}
}

verifyButton.addEventListener("click", async () => {
	const storedCredential = localStorage.getItem(STORAGE_KEY);
	if (!storedCredential || !passwordInput.value) {
		statusMessage.textContent = "Save a password first, then enter it here to check it.";
		return;
	}

	try {
		const credential = JSON.parse(storedCredential);
		const hash = await derivePasswordHash(passwordInput.value, base64ToBytes(credential.salt));
		const matches = hashesMatch(hash, base64ToBytes(credential.hash));
		statusMessage.textContent = matches ? "That password matches." : "That password does not match.";
	} catch (error) {
		statusMessage.textContent = "Could not verify the stored password.";
		console.error(error);
	}
});
