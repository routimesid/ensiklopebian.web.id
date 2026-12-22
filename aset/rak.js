'use strict'
const $=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const search=$('#q')
if(search){
 if(innerWidth<385)search.placeholder='Judul, kategori, atau kode'
 const grid=$('#grid'), cards=all('.card'), options=all('[data-filter]')
 let active='semua',page=1
 const PER=24
 function update(){
  const text=search.value.toLocaleLowerCase('id').trim()
  let n=0
  const order=$('#urut').value
  const sorted=cards.slice()
  if(order!=='default')sorted.sort((a,b)=>order==='title'?a.dataset.title.localeCompare(b.dataset.title,'id'):a.dataset[order]-b.dataset[order])
  const cocok=[]
  for(const item of sorted){
   const {category,title,code}=item.dataset
   const label=options.find(button=>button.dataset.filter===category).textContent
   const ok=(active!=='semua'&&category!==active)||![title,code,label,category].join(' ').toLocaleLowerCase('id').includes(text)
   item.hidden=true
   if(!ok)cocok.push(item)
   grid.append(item)
  }
  n=cocok.length
  const pages=Math.max(1,Math.ceil(n/PER));page=Math.min(page,pages)
  for(const item of cocok.slice((page-1)*PER,page*PER)){item.hidden=false;const img=item.querySelector('img[data-src]');if(img){img.src=img.dataset.src;delete img.dataset.src}}
  const nav=$('#halaman')
  if(nav){
   nav.hidden=pages<2
   nav.innerHTML=''
   const btn=(label,ke,dis,cur)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=dis
    if(cur)b.setAttribute('aria-current','page')
    b.onclick=()=>{page=ke;update();$('#koleksi').scrollIntoView()}
    nav.append(b)
   }
   btn('Sebelumnya',page-1,page<2)
   for(let i=1;i<=pages;i++)btn(String(i),i,false,i===page)
   btn('Berikutnya',page+1,page>=pages)
  }
  $('#count').textContent=n;$('#none').hidden=!!n
  for(const x of options)x.setAttribute('aria-pressed',String(active===x.dataset.filter))
 }
 for(const x of options)x.onclick=()=>{active=x.dataset.filter;page=1;update();x.scrollIntoView({block:'nearest',inline:'nearest'})}
 search.oninput=()=>{page=1;update()}
 $('#urut').onchange=()=>{page=1;update()}
 $('#none button').onclick=()=>{active='semua';search.value='';page=1;update();search.focus()}
 $('.search').onsubmit=e=>{e.preventDefault();update();$('#koleksi').scrollIntoView()}
 for(const el of all('.search,.sort,.filters'))el.hidden=false
 update()
}
const menu=$('.mob')
document.addEventListener('click',e=>{if(!menu.querySelector('summary').contains(e.target))menu.open=false})
async function copy(text){
 try{await navigator.clipboard.writeText(text);return true}
 catch{window.prompt('Salin teks ini',text);return false}
}
const share=$('.share')
if(share){
 share.hidden=false
 share.onclick=async()=>{if(await copy(location.href.split(/[?#]/)[0])){$('.share span').textContent='Tersalin';setTimeout(()=>$('.share span').textContent='Salin tautan',2300)}}
}
if($('#order'))$('#order').onsubmit=async e=>{
 e.preventDefault()
 const text='Halo Ensiklopebian, saya ingin membahas pesanan '+$('#product').value.toLowerCase()+'.\n'+$('#brief').value.trim()
 $('#result').textContent=(await copy(text))?'Pesan tersalin. Belum ada data terkirim.':''
}
function sync(){
 try{
  const r=indexedDB.open('ensiklopebian-buku-v1')
  r.onupgradeneeded=()=>r.transaction.abort()
  r.onsuccess=()=>{
   const db=r.result
   const req=db.transaction('koleksi').objectStore('koleksi').getAllKeys()
   req.onsuccess=()=>{
     const keys=new Set(req.result)
     for(const btn of all('.install')){
       const has=keys.has(btn.dataset.id)
       const label=has?'Di rak':'Pasang'
       btn.querySelector('span').textContent=label;btn.classList.toggle('saved',has)
       btn.setAttribute('aria-label',label+' '+btn.closest('article').querySelector('h1,h3').textContent)
     }
   }
   db.close()
  }
 }catch{}
}
window.addEventListener('pageshow',sync)
window.addEventListener('focus',sync)
