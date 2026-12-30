// Experiment 1: Custom EventEmitter, DOM-like events, and Node.js event loop
const EventEmitter = require("events");

// 1. Custom EventEmitter
class MyEmitter extends EventEmitter {}
const emitter = new MyEmitter();

emitter.on("greet", (name) => console.log(`Hello, ${name}!`));
emitter.on("exit", () => console.log("Exit event triggered."));

emitter.emit("greet", "Student");
emitter.emit("exit");

// 2. Simulate DOM-like event handling in Node.js
const button = new EventEmitter();
button.addEventListener = button.on.bind(button);
button.removeEventListener = button.off.bind(button);
button.click = () => button.emit("click");

button.addEventListener("click", () => console.log("Button was clicked!"));
button.click();

// 3. Event loop demonstration
console.log("Synchronous: Start");
setTimeout(() => console.log("setTimeout callback"), 0);
setImmediate(() => console.log("setImmediate callback"));
process.nextTick(() => console.log("process.nextTick callback"));
Promise.resolve().then(() => console.log("Promise callback"));
console.log("Synchronous: End");