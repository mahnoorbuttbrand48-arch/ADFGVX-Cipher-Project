
// ADFGVX Cipher - Encryption and Decryption

const symbols = "ADFGVX";
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

// Fixed 6x6 Polybius Square for educational use
const square = [
    ["A", "B", "C", "D", "E", "F"],
    ["G", "H", "I", "J", "K", "L"],
    ["M", "N", "O", "P", "Q", "R"],
    ["S", "T", "U", "V", "W", "X"],
    ["Y", "Z", "0", "1", "2", "3"],
    ["4", "5", "6", "7", "8", "9"]
];

// Convert plaintext characters into ADFGVX pairs
function substitute(text) {
    let result = "";

    for (let char of text) {
        const index = alphabet.indexOf(char);

        if (index === -1) {
            throw new Error("Unsupported character: " + char);
        }

        const row = Math.floor(index / 6);
        const col = index % 6;

        result += symbols[row] + symbols[col];
    }

    return result;
}

// Convert ADFGVX pairs back into plaintext
function reverseSubstitute(text) {
    let result = "";

    if (text.length % 2 !== 0) {
        throw new Error("Invalid ciphertext length.");
    }

    for (let i = 0; i < text.length; i += 2) {
        const row = symbols.indexOf(text[i]);
        const col = symbols.indexOf(text[i + 1]);

        if (row === -1 || col === -1) {
            throw new Error("Invalid ADFGVX characters.");
        }

        result += square[row][col];
    }

    return result;
}

// Get alphabetical order of keyword columns
function getColumnOrder(key) {
    return [...key]
        .map((char, index) => ({ char, index }))
        .sort((a, b) =>
            a.char.localeCompare(b.char) || a.index - b.index
        )
        .map(item => item.index);
}

// Columnar Transposition Encryption
function transposeEncrypt(text, key) {
    const columns = key.length;
    const rows = Math.ceil(text.length / columns);
    let result = "";

    const order = getColumnOrder(key);

    for (const col of order) {
        for (let row = 0; row < rows; row++) {
            const index = row * columns + col;

            if (index < text.length) {
                result += text[index];
            }
        }
    }

    return result;
}

// Columnar Transposition Decryption
function transposeDecrypt(text, key) {
    const columns = key.length;
    const rows = Math.ceil(text.length / columns);
    const remainder = text.length % columns;

    const order = getColumnOrder(key);
    const columnData = new Array(columns).fill("");

    let position = 0;

    for (const col of order) {
        const length = remainder === 0
            ? rows
            : (col < remainder ? rows : rows - 1);

        columnData[col] = text.slice(position, position + length);
        position += length;
    }

    let result = "";

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            if (row < columnData[col].length) {
                result += columnData[col][row];
            }
        }
    }

    return result;
}

// Main Encryption Function
function encryptMessage() {
    try {
        const message = document
            .getElementById("message").value
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");

        const key = document
            .getElementById("keyword").value
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");

        if (!message || !key) {
            throw new Error("Please enter a message and keyword.");
        }

        const substituted = substitute(message);
        const encrypted = transposeEncrypt(substituted, key);

        document.getElementById("result").value = encrypted;

    } catch (error) {
        document.getElementById("result").value =
            "Error: " + error.message;
    }
}

// Main Decryption Function
function decryptMessage() {
    try {
        const ciphertext = document
            .getElementById("message").value
            .toUpperCase()
            .replace(/\s/g, "");

        const key = document
            .getElementById("keyword").value
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "");

        if (!ciphertext || !key) {
            throw new Error("Please enter ciphertext and keyword.");
        }

        if (!/^[ADFGVX]+$/.test(ciphertext)) {
            throw new Error("Ciphertext must contain only A, D, F, G, V, X.");
        }

        const transposed = transposeDecrypt(ciphertext, key);
        const decrypted = reverseSubstitute(transposed);

        document.getElementById("result").value = decrypted;

    } catch (error) {
        document.getElementById("result").value =
            "Error: " + error.message;
    }
}

// Clear all fields
function clearFields() {
    document.getElementById("message").value = "";
    document.getElementById("keyword").value = "";
    document.getElementById("result").value = "";
}
