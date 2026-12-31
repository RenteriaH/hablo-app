/** Junta bloques de 1024 muestras mono y los manda al hilo principal. Sin dependencias: se carga tal cual. */
class HabloCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buf = new Float32Array(1024);
    this.n = 0;
    this.alive = true;
    this.port.onmessage = () => {
      this.port.postMessage(this.buf.slice(0, this.n));
      this.port.postMessage(null);
      this.alive = false;
    };
  }
  process(inputs) {
    const ch = inputs[0];
    const len = ch && ch[0] ? ch[0].length : 0;
    for (let i = 0; i < len && this.alive; i++) {
      let s = 0;
      for (let c = 0; c < ch.length; c++) s += ch[c][i];
      this.buf[this.n++] = s / ch.length;
      if (this.n === this.buf.length) {
        this.port.postMessage(this.buf, [this.buf.buffer]);
        this.buf = new Float32Array(1024);
        this.n = 0;
      }
    }
    return this.alive;
  }
}
registerProcessor('hablo-capture', HabloCapture);
