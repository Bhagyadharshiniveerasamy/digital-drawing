
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const color = document.getElementById("color");
const size = document.getElementById("size");
const sizeValue = document.getElementById("sizeValue");

const undoBtn = document.getElementById("undo");
const redoBtn = document.getElementById("redo");

let drawing = false;
let erasing = false;

let undoStack = [];
let redoStack = [];

let lastX = 0;
let lastY = 0;

// Set canvas size
function setupCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, rect.width, rect.height);

    undoStack = [];
    redoStack = [];
    saveState();
}

function saveState() {
    undoStack.push(ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ));

    if (undoStack.length > 30) {
        undoStack.shift();
    }
}

// Get mouse or touch position
function getPosition(e) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

// Start drawing
canvas.addEventListener("pointerdown", (e) => {
    drawing = true;

    canvas.setPointerCapture(e.pointerId);

    saveState();
    redoStack = [];

    const pos = getPosition(e);
    lastX = pos.x;
    lastY = pos.y;
});

// Draw
canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;

    const pos = getPosition(e);

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pos.x, pos.y);

    ctx.strokeStyle = erasing ? "white" : color.value;
    ctx.lineWidth = size.value;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.stroke();

    lastX = pos.x;
    lastY = pos.y;
});

function stopDrawing() {
    drawing = false;
    ctx.closePath();
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);
canvas.addEventListener("lostpointercapture", stopDrawing);

// Brush size
size.addEventListener("input", () => {
    sizeValue.textContent = size.value;
});

// Eraser
document.getElementById("eraser").addEventListener("click", () => {
    erasing = !erasing;

    document.getElementById("eraser").textContent =
        erasing ? "Drawing Mode" : "Eraser";
});

// Undo
undoBtn.addEventListener("click", () => {
    if (undoStack.length <= 1) return;

    redoStack.push(
        undoStack.pop()
    );

    ctx.putImageData(
        undoStack[undoStack.length - 1],
        0, 0
    );
});

// Redo
redoBtn.addEventListener("click", () => {
    if (redoStack.length === 0) return;

    const state = redoStack.pop();
    undoStack.push(state);

    ctx.putImageData(state, 0, 0);
});

// Clear canvas
document.getElementById("clear").addEventListener("click", () => {
    const rect = canvas.getBoundingClientRect();

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, rect.width, rect.height);

    redoStack = [];
    saveState();
});

// Save drawing
document.getElementById("save").addEventListener("click", () => {
    const link = document.createElement("a");

    link.download = "my-drawing.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});

// Initialize
setupCanvas();
