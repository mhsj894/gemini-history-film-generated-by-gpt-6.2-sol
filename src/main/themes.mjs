const palettes = [
  ['#e8e2ce','#172b3a','#4e5e59','#234d71','#c0c5bb'],
  ['#e8ebdf','#132c42','#496471','#2456a2','#c5cfd0'],
  ['#e6ecdf','#143b48','#48696c','#247d80','#c1d3cc'],
  ['#fbefdb','#202f48','#635f67','#d44f3b','#ead1b4'],
  ['#e3e9e2','#153a44','#546d72','#176a79','#cbd8d4'],
  ['#f4ead3','#2b3141','#665d53','#aa5428','#e3d2b3'],
  ['#171635','#f9f3ff','#9f91c0','#ffca6b','#40385e'],
  ['#102636','#dcf2f0','#9ab9c4','#79e1b9','#294b59'],
  ['#ffe756','#272014','#5f4e2d','#b64b32','#ebc22c'],
  ['#101a19','#ceffdf','#7ba28f','#77fa9a','#233f2f'],
  ['#181b23','#eff2f7','#adb0bc','#c8cee0','#353a47'],
  ['#110e1b','#fff2df','#afa0be','#ffca6e','#342a46'],
  ['#0d1022','#e9e8ff','#a49bcf','#aaa4ff','#2b2a51'],
  ['#101522','#f5f9ff','#aebdce','#bddefd','#2c3b55'],
  ['#111222','#fff0fb','#b6a8cf','#ff6baf','#34294a'],
  ['#170e17','#fff1e8','#c6929d','#ff744b','#472334'],
  ['#15121e','#fff4e5','#cabbcf','#ffcc80','#3d2b42'],
  ['#0d1220','#ecf2f3','#abb7ce','#ffcd83','#2a3548'],
];

export const themes = palettes.map(([bg, ink, mute, accent, grid], index) => Object.freeze({
  bg, ink, mute, accent, grid, light: index < 6 || index === 8,
}));
