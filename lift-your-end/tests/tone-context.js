// 由 sound-stress-browser.mjs 在页面里加载，Vite 让它与 src/ 使用同一份 Tone.js
import * as Tone from 'tone';

export const immediateSeconds = () => Tone.immediate();
export const contextState =() => Tone.getContext().state;
export const transportState = () => Tone.getTransport().state;
