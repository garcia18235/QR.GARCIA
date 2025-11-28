let selectedColor = "#000000";
let qr = null;
let qrExists = false;
let popupTimer = null;

const qrNameInput = document.getElementById("qrName");
const linkInput = document.getElementById("link");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const qrcodeDiv = document.getElementById("qrcode");
const deleteMsg = document.getElementById("deleteMsg");
const colorList = document.querySelectorAll(".color");

// ============================
// FUNCIONES DE UTILIDAD
// ============================

// Mostrar popup (TOAST) de manera ordenada
function showPopup(msg, type = "ok", duration = 2200) {
    const popup = document.getElementById("popup");
    popup.innerText = msg;
    popup.style.background = type === "error" ? "#ff3131" : "#3d5afe";

    popup.classList.remove("show");
    void popup.offsetWidth;
    popup.classList.add("show");

    if (popupTimer) clearTimeout(popupTimer);
    popupTimer = setTimeout(() => {
        popup.classList.remove("show");
    }, duration);
}

// Validación de URL
function validarURL(url) {
    const regex = /^(https?:\/\/)[\w\-]+(\.[\w\-]+)+(\/[\w\-\.\/]*)*(\?[\w\-\.\/&=]*)?(\#[\w\-\.\/]*)?$/i;
    return regex.test(url);
}

// Función para actualizar el estado visual del input (rojo/verde)
function updateInputStatus(inputElement, isValid) {
    inputElement.classList.remove("valid", "invalid");
    if (inputElement.value.trim() === "") {
        return;
    }
    inputElement.classList.add(isValid ? "valid" : "invalid");
}

// Función para limpiar campos y validaciones
function clearInputsAndValidation() {
    qrNameInput.value = "";
    linkInput.value = "";
    qrNameInput.classList.remove("valid", "invalid");
    linkInput.classList.remove("valid", "invalid");
}


// ============================
// EVENTOS DE VALIDACIÓN
// ============================

qrNameInput.addEventListener("input", () => {
    qrNameInput.classList.remove("valid", "invalid");
});
qrNameInput.addEventListener("blur", () => {
    const isValid = qrNameInput.value.trim() !== "";
    updateInputStatus(qrNameInput, isValid);
});

linkInput.addEventListener("input", () => {
    linkInput.classList.remove("valid", "invalid");
});
linkInput.addEventListener("blur", () => {
    const value = linkInput.value.trim();
    const isValid = value !== "" && validarURL(value);
    updateInputStatus(linkInput, isValid);
});

// ============================
// SELECCIÓN DE COLOR (Mantiene el estado seleccionado)
// ============================

colorList.forEach(c => {
    c.addEventListener("click", () => {
        colorList.forEach(cc => cc.classList.remove("active"));
        c.classList.add("active");
        selectedColor = c.dataset.color;
        
        // Si ya hay un QR, lo regeneramos con el nuevo color
        if (qrExists) {
            const canvasElement = qrcodeDiv.querySelector('canvas');
            // Nota: Intentamos obtener el texto del QR ya generado para regenerarlo
            const currentText = canvasElement ? canvasElement.parentNode.__canvas.currentText : '';

            if (currentText) {
                qrcodeDiv.innerHTML = "";
                qr = new QRCode(qrcodeDiv, {
                    text: currentText,
                    width: 300,
                    height: 300,
                    colorDark: selectedColor,
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.H
                });
                showPopup("🎨 Color de QR actualizado");
            }
        }
    });
});

// ============================
// GENERAR QR (Validación estricta y Simulación)
// ============================

generateBtn.addEventListener("click", () => {
    const name = qrNameInput.value.trim();
    const link = linkInput.value.trim();
    let firstErrorField = null;

    // 1. Validar Nombre
    if (name === "") {
        qrNameInput.classList.add("invalid");
        firstErrorField = "Nombre del código QR";
    } else {
        qrNameInput.classList.add("valid");
        qrNameInput.classList.remove("invalid");
    }

    // 2. Validar Enlace
    if (link === "") {
        linkInput.classList.add("invalid");
        if (!firstErrorField) firstErrorField = "Enlace (URL)";
    } else if (!validarURL(link)) {
        linkInput.classList.add("invalid");
        if (!firstErrorField) firstErrorField = "Enlace (URL)";
    } else {
        linkInput.classList.add("valid");
        linkInput.classList.remove("invalid");
    }

    // Si hay error, mostramos el mensaje y detenemos
    if (firstErrorField) {
        let msg = `⚠️ El campo **${firstErrorField}** está vacío o `;
        if (firstErrorField === "Enlace (URL)") {
            msg += "no es una URL válida.";
        } else {
            msg += "está vacío.";
        }
        showPopup(msg, "error");
        return;
    }

    // Si todo es válido, iniciamos la simulación
    generateBtn.innerText = "Creando...";
    generateBtn.disabled = true;
    generateBtn.classList.add("is-creating");

    setTimeout(() => {
        // Limpiar cualquier QR previo
        qrcodeDiv.innerHTML = "";

        // Generar QR
        qr = new QRCode(qrcodeDiv, {
            text: link,
            width: 300,
            height: 300,
            colorDark: selectedColor,
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });

        qrExists = true;

        // Limpiar campos y validaciones después de generar el QR
        clearInputsAndValidation();

        showPopup("✅ QR generado con éxito");
        downloadBtn.style.display = "block";
        
        // Finalizar simulación
        generateBtn.innerText = "Generar Código QR";
        generateBtn.disabled = false;
        generateBtn.classList.remove("is-creating");
    }, 1200);
});

// ============================
// DESCARGAR (MODIFICADO PARA MÁXIMA CALIDAD)
// ============================

downloadBtn.addEventListener("click", () => {
    if (!qrExists) {
        showPopup("⚠️ Primero genera un QR", "error");
        return;
    }
    document.getElementById("modal").style.display = "flex";
});

document.querySelectorAll(".close-modal").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById("modal").style.display = "none";
        document.getElementById("confirmModal").style.display = "none";
    });
});

document.querySelectorAll(".format-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
        const type = e.currentTarget.dataset.type;
        if (!type) return; 

        const canvas = document.querySelector("#qrcode canvas");
        if (!canvas) {
            showPopup("⚠️ Error al obtener el QR", "error");
            document.getElementById("modal").style.display = "none";
            return;
        }

        // Usamos toDataURL para obtener la máxima calidad del canvas
        let dataURL;
        if (type === 'png') {
            dataURL = canvas.toDataURL("image/png"); // PNG es sin pérdidas
        } else if (type === 'jpg') {
            dataURL = canvas.toDataURL("image/jpeg", 1.0); // 1.0 = Máxima calidad JPG
        } else {
            dataURL = canvas.toDataURL("image/png");
        }
        
        const fileName = "qr-code"; 

        const a = document.createElement("a");
        a.href = dataURL;
        a.download = `${fileName}.${type}`;
        a.click();

        showPopup(`⬇️ Descargando QR como ${type.toUpperCase()} (máx. calidad)...`);
        document.getElementById("modal").style.display = "none";
    });
});

// ============================
// ELIMINAR QR
// ============================

qrcodeDiv.addEventListener("click", () => {
    if (!qrExists) return;
    document.getElementById("confirmModal").style.display = "flex";
});

document.getElementById("confirmYes").addEventListener("click", () => {
    qrcodeDiv.innerHTML = "";
    qrExists = false;
    downloadBtn.style.display = "none";
    document.getElementById("confirmModal").style.display = "none";
    
    clearInputsAndValidation();
    
    showPopup("❌ QR eliminado", "error");
});

const qrContainer = document.getElementById("qrContainer");
qrContainer.addEventListener("mouseover", (e) => {
    if (!qrExists) return;
    if (qrcodeDiv.contains(e.target) || e.target === qrcodeDiv) {
        deleteMsg.style.display = "block";
    }
});
qrContainer.addEventListener("mouseout", () => {
    deleteMsg.style.display = "none";
});

document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
        document.getElementById("modal").style.display = "none";
        document.getElementById("confirmModal").style.display = "none";
    }
});

