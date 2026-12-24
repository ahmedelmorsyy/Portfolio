function e(e,n){let r=document.createElement(`iframe`);r.setAttribute(`aria-hidden`,`true`),r.style.cssText=`position:fixed;left:-10000px;top:0;width:210mm;height:297mm;border:0;`,document.body.appendChild(r);let i=r.contentDocument;if(!i){r.remove();return}i.open(),i.write(`<!doctype html>
<html lang="${n.lang}" dir="${n.dir}">
  <head>
    <meta charset="utf-8" />
    <title>${n.title.replace(/</g,``)}</title>
    <style>${n.css}</style>
  </head>
  <body>${e}</body>
</html>`),i.close();let a=()=>{r.contentWindow?.focus(),r.contentWindow?.print(),window.setTimeout(()=>r.remove(),1200)};t(i).then(()=>window.setTimeout(a,450))}function t(e){let t=Array.from(e.images);return t.length===0?Promise.resolve():Promise.all(t.map(e=>new Promise(t=>{if(e.complete&&e.naturalWidth>0){t();return}let n=()=>t();e.addEventListener(`load`,n,{once:!0}),e.addEventListener(`error`,n,{once:!0}),window.setTimeout(n,1500);let r=e.getAttribute(`src`);r&&(e.src=r)}))).then(()=>void 0)}function n(e,n,r=180){let i=document.createElement(`iframe`);i.setAttribute(`aria-hidden`,`true`),i.style.cssText=`position:fixed;inset:auto 0 0 auto;width:0;height:0;border:0;`,document.body.appendChild(i);let a=i.contentDocument;if(!a){i.remove();return}let o=Array.from(document.querySelectorAll(`style, link[rel="stylesheet"]`)).map(e=>e.outerHTML).join(`
`);a.open(),a.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    ${o}
    <style>${n}</style>
  </head>
  <body>${e}</body>
</html>`),a.close();let s=()=>{i.contentWindow?.focus(),i.contentWindow?.print(),window.setTimeout(()=>i.remove(),800)};t(a).then(()=>window.setTimeout(s,r))}function r(e){let t=getComputedStyle(e).getPropertyValue(`--card-accent`).trim()||e.style.getPropertyValue(`--card-accent`).trim()||`#2563EB`;n(e.outerHTML,`
      @page { size: 86mm 54mm; margin: 0; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
      html, body {
        margin: 0;
        padding: 0;
        width: 86mm;
        height: 54mm;
        background: #fff;
      }
      .id-card {
        box-shadow: none;
        border-radius: 0;
        border: 0;
        --card-accent: ${t};
      }
      .id-card__head {
        background: ${t} !important;
        background-color: ${t} !important;
        color: #fff !important;
      }
    `)}function i(e){n(e,`
      @page { size: 80mm auto; margin: 4mm; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
      html, body {
        margin: 0;
        padding: 0;
        width: 72mm;
        background: #fff;
        color: #111;
        font-family: 'IBM Plex Sans', 'IBM Plex Sans Arabic', sans-serif;
      }
    `,220)}export{r as n,e as r,i as t};