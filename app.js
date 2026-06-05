// --- CONFIGURACIÓN ---
const WHATSAPP_NUMBER = "56936839352"; // Número oficial de contacto de Gimnasio Iron Wolf

// --- MENÚ RESPONSIVE ---
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll(".nav-link");

if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
        navMenu.classList.toggle("active");
        const icon = navToggle.querySelector("i");
        if (navMenu.classList.contains("active")) {
            icon.className = "fa-solid fa-xmark";
        } else {
            icon.className = "fa-solid fa-bars";
        }
    });

    // Cerrar menú al hacer clic en un enlace
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
            const icon = navToggle.querySelector("i");
            icon.className = "fa-solid fa-bars";
        });
    });
}

// --- ACTIVE LINK AL HACER SCROLL ---
window.addEventListener("scroll", () => {
    let current = "";
    const sections = document.querySelectorAll("section");
    const scrollPosition = window.pageYOffset + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            current = section.getAttribute("id");
        }
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href").includes(current)) {
            link.classList.add("active");
        }
    });
});

// --- SELECTORES DE PLANES ---
const planSelectButtons = document.querySelectorAll(".select-plan-btn");
const calcPlanSelector = document.getElementById("calcPlan");

planSelectButtons.forEach(button => {
    button.addEventListener("click", (e) => {
        const planId = button.getAttribute("data-plan-id");
        if (calcPlanSelector) {
            calcPlanSelector.value = planId;
            updateCalculator();
        }
    });
});

// --- CALCULADORA DE MEMBRESÍA ---
const periodButtons = document.querySelectorAll(".period-btn");
let selectedMonths = 1;

// Configuración de descuentos por periodos
const discounts = {
    1: 0,
    3: 0.05,
    6: 0.10,
    12: 0.15
};

periodButtons.forEach(button => {
    button.addEventListener("click", () => {
        periodButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
        selectedMonths = parseInt(button.getAttribute("data-months"));
        updateCalculator();
    });
});

if (calcPlanSelector) {
    calcPlanSelector.addEventListener("change", updateCalculator);
}

function updateCalculator() {
    const planSelect = document.getElementById("calcPlan");
    const resMensualidad = document.getElementById("resMensualidad");
    const resMatricula = document.getElementById("resMatricula");
    const resDescuento = document.getElementById("resDescuento");
    const discountRow = document.getElementById("discountRow");
    const resTotal = document.getElementById("resTotal");

    if (!planSelect || !resMensualidad || !resMatricula || !resTotal) return;

    const selectedOption = planSelect.options[planSelect.selectedIndex];
    const pricePerMonth = parseInt(selectedOption.getAttribute("data-price"));
    const matricula = 15000; // Matrícula anual fija

    const discountPercentage = discounts[selectedMonths];
    const rawSubtotal = pricePerMonth * selectedMonths;
    const discountAmount = rawSubtotal * discountPercentage;
    const totalPayment = (rawSubtotal - discountAmount) + matricula;

    // Actualizar Interfaz
    resMensualidad.textContent = formatCurrency(pricePerMonth);
    resMatricula.textContent = formatCurrency(matricula);

    if (discountAmount > 0) {
        discountRow.classList.remove("hidden");
        resDescuento.textContent = `-${formatCurrency(discountAmount)}`;
    } else {
        discountRow.classList.add("hidden");
    }

    resTotal.textContent = formatCurrency(totalPayment);
}

function formatCurrency(value) {
    return new Intl.NumberFormat("es-CL", {
        style: "currency",
        currency: "CLP",
        minimumFractionDigits: 0
    }).format(value);
}

// Inicializar la calculadora
if (calcPlanSelector) {
    updateCalculator();
}

// --- FORMULARIO DE PRE-INSCRIPCIÓN & WHATSAPP ---
const preInscripcionForm = document.getElementById("preInscripcionForm");

if (preInscripcionForm) {
    preInscripcionForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const nombre = document.getElementById("formNombre").value;
        const email = document.getElementById("formEmail").value;
        const telefono = document.getElementById("formTelefono").value || "No especificado";
        const objetivo = document.getElementById("formObjetivo").value;
        
        // Obtener datos del plan seleccionado en el simulador
        const planSelect = document.getElementById("calcPlan");
        const selectedPlanName = planSelect.options[planSelect.selectedIndex].text;
        const totalSimulado = document.getElementById("resTotal").textContent;

        // Formatear mensaje para WhatsApp
        const textMessage = 
`¡Hola Gimnasio Iron Wolf! 🐺👋
Me gustaría realizar mi pre-inscripción. Aquí tienes mis datos:

👤 Nombre: ${nombre}
📧 Correo: ${email}
📞 WhatsApp: ${telefono}
💪 Plan de Interés: ${selectedPlanName} (Simulado por ${selectedMonths} mes/es)
🎯 Objetivo: ${objetivo}
💵 Total estimado (primer pago): ${totalSimulado}

¿Cuándo podría asistir para mi evaluación e inducción? ¡Muchas gracias!`;

        // Codificar mensaje y redirigir
        const encodedText = encodeURIComponent(textMessage);
        const whatsappUrl = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodedText}`;
        
        window.open(whatsappUrl, "_blank");
    });
}

// --- INDICADOR DE HORARIO EN TIEMPO REAL (CHILE TIMEZONE) ---
function updateGymStatus() {
    const statusIndicator = document.getElementById("statusIndicator");
    const statusText = document.getElementById("statusText");

    if (!statusIndicator || !statusText) return;

    // Obtener la hora local actual de Santiago de Chile usando la API Intl
    const options = { timeZone: "America/Santiago", hour12: false };
    const formatter = new Intl.DateTimeFormat("en-US", {
        ...options,
        weekday: "short",
        hour: "numeric",
        minute: "numeric"
    });

    const formattedParts = formatter.formatToParts(new Date());
    const partMap = {};
    formattedParts.forEach(p => partMap[p.type] = p.value);

    // Días en formato inglés corto (mon, tue, wed, thu, fri, sat, sun)
    const day = partMap.weekday.toLowerCase();
    const hour = parseInt(partMap.hour);
    const minute = parseInt(partMap.minute);

    let isOpen = false;

    // Lunes a Viernes
    if (day !== "sat" && day !== "sun") {
        // Turno Mañana: 07:00 a 11:00
        const morningOpen = (hour > 7 || (hour === 7 && minute >= 0)) && hour < 11;
        // Turno Tarde/Noche: 15:00 a 22:00
        const eveningOpen = (hour > 15 || (hour === 15 && minute >= 0)) && hour < 22;
        
        if (morningOpen || eveningOpen) {
            isOpen = true;
        }
    } 
    // Sábados (10:00 a 16:00 continuado)
    else if (day === "sat") {
        if ((hour > 10 || (hour === 10 && minute >= 0)) && hour < 16) {
            isOpen = true;
        }
    }
    // Domingos y feriados: Cerrado

    // Actualizar indicador en UI
    if (isOpen) {
        statusIndicator.className = "status-indicator open";
        statusText.textContent = "ABIERTO AHORA";
    } else {
        statusIndicator.className = "status-indicator closed";
        statusText.textContent = "CERRADO AHORA";
    }
}

// Ejecutar indicador de horario al cargar
updateGymStatus();
// Actualizar cada 30 segundos
setInterval(updateGymStatus, 30000);
