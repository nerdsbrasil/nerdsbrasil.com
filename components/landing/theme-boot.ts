// Sem imports: usado pelo layout de servidor.

/** Script inline: aplica o tema salvo antes do primeiro paint (evita flash). */
export const THEME_BOOT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem("nb:prefs")||"{}");if(p.theme==="dark"||p.theme==="light"){document.currentScript.parentElement.setAttribute("data-theme",p.theme)}}catch(e){}})()`;
