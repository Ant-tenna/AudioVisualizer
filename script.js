import WaveSurfer from "https://cdn.jsdelivr.net/npm/wavesurfer.js@8.1.1/dist/wavesurfer.esm.js";

const file = document.getElementById("file");
const audio = document.getElementById("audio");
const selection = document.getElementById("selection");
const hideButton = document.getElementById("hideSelection");
const showButton = document.getElementById("showSelection");
const playButton = document.getElementById("playButton")
const volume = document.getElementById("volume");

const arriba = document.getElementById("canvasArriba");
const abajo = document.getElementById("canvasAbajo");
const ctxArriba = arriba.getContext("2d");
const ctxAbajo = abajo.getContext("2d");

let audioCtx;
let analyzer;
let data;

function ajustarCanvas() {
    for (const canvas of [arriba, abajo]) {
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
    }
}
ajustarCanvas();
window.addEventListener("resize", ajustarCanvas);

const wavesurfer = WaveSurfer.create({
    container: "#waveform",
    media: audio,
    height: window.innerHeight * 0.7,
    waveColor: "#282548", 
    progressColor: "#e0f6fa",
    barGap: 2,
    minPxPerSec: 100, 
    autoScroll: true, 
    autoCenter: true,  
    hideScrollbar: true,
});

file.onchange = () => {
    if(!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
    wavesurfer.loadBlob(file.files[0]);

}

playButton.onclick = () => {
    if (!audio.src) return; // todavía no hay canción

    if (audio.paused) {
        audio.play();
    } else {
        audio.pause();
    }
};

function buttonUpdate() {
    playButton.textContent = audio.paused ? "▶" : "❚❚";
    playButton.ariaLabel = audio.paused ? "Play" : "Pause";
}

audio.addEventListener("play", buttonUpdate);
audio.addEventListener("pause", buttonUpdate);
audio.addEventListener("emptied", buttonUpdate);

audio.volume = volume.value;
volume.oninput = () => {
    audio.volume = volume.value;
};

hideButton.onclick = () => {
    selection.hidden = true;
    showButton.hidden = false;
}

showButton.onclick = () => {
    selection.hidden = false;
    showButton.hidden = true;
}

audio.onplay = () => {
    if(!audioCtx) {
        audioCtx = new AudioContext();

        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer);
        analyzer.connect(audioCtx.destination);

        analyzer.fftSize = 256;

        data = new Uint8Array(analyzer.frequencyBinCount);

        console.log(data);
        draw();
    }
    audioCtx.resume();
}

function draw() {
    analyzer.getByteFrequencyData(data);

    ctxArriba.clearRect(0, 0, arriba.width, arriba.height);
    ctxAbajo.clearRect(0, 0, abajo.width, abajo.height);

    const total = Math.floor(data.length * 1);
    const barWidth = arriba.width / total;


    for(let i = 0; i < total; i++){
        
        const height = (data[i] / 255) * abajo.height;
        const x = i * barWidth;

        const color = "#a5353d";
        ctxArriba.fillStyle = color;
        ctxAbajo.fillStyle = color;

        // abajo: la barra nace en el borde inferior y sube
        ctxAbajo.fillRect(x, abajo.height - height, barWidth - 2, height);

        // arriba: nace en el borde superior (y = 0) y baja
        ctxArriba.fillRect(arriba.width - x - barWidth, 0, barWidth - 2, height);
    }

    requestAnimationFrame(draw);
}

