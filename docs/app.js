const $=s=>document.querySelector(s), main=$('main'), tabs=['Pusula','Hisseler','Halka arz','Temettü','İzleme']
const stocks={THYAO:'Türk Hava Yolları',ASELS:'Aselsan',TUPRS:'Tüpraş',BIMAS:'BİM Mağazalar',FROTO:'Ford Otosan',EREGL:'Ereğli Demir Çelik',KCHOL:'Koç Holding',SISE:'Şişecam',GARAN:'Garanti BBVA',AKBNK:'Akbank',SAHOL:'Sabancı Holding',TCELL:'Turkcell',PGSUS:'Pegasus',MGROS:'Migros',ENKAI:'Enka İnşaat',ISCTR:'İş Bankası C',YKBNK:'Yapı Kredi',PETKM:'Petkim',TOASO:'Tofaş',TTKOM:'Türk Telekom'}
const money=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2})+' ₺'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const link=(url,t)=>'<a target="_blank" rel="noopener" href="'+url+'">'+t+' ↗</a>'
const spkUrl='https://spk.gov.tr/istatistikler/basvurular/ilk-halka-arz-basvurusu'
const tv=c=>'https://tr.tradingview.com/symbols/BIST-'+c+'/'
const cards=items=>'<div class="cards">'+items.map(([name,value])=>'<article><small>'+name+'</small><b>'+value+'</b></article>').join('')+'</div>'
function fields(labels,values){return '<div class="cards">'+labels.map((x,i)=>'<label>'+x+'<input type="number" step="any" value="'+(values[i]??'')+'"></label>').join('')+'</div><div id="result"></div>'}
function calc(fn){let inputs=[...main.querySelectorAll('input')];function update(){let a=inputs.map(x=>x.valueAsNumber);$('#result').innerHTML=a.every(Number.isFinite)?fn(...a):'Hesaplama için tüm alanları doldurun.'}inputs.forEach(x=>x.oninput=update);update()}
function watch(){
try{return JSON.parse(localStorage.getItem('fp:watch')||'[]').filter(x=>/^[A-Z][A-Z0-9]{1,11}$/.test(x))}catch{return []}}
function list(n=20,entries=Object.entries(stocks)){return entries.slice(0,n).map(([c,name])=>'<button class="row item" onclick="location.hash=\''+c+'\'"><b class="logo">'+c.slice(0,2)+'</b><span><b>'+c+'</b><small>'+name+'</small></span>›</button>').join('')}
function rows(n){return '<div class="list">'+spk.rows.slice(0,n).map(([name,date])=>'<div class="row"><b>'+esc(name)+'</b><small>'+date+'</small></div>').join('')+'</div>'}
function draw(years){
 const data=[0];for(let i=1;i<=years;i++)data.push(data[i-1]*1.05+6000)
 const end=data.at(-1),points=data.map((v,i)=>[20+620*i/years,216-187*v/end])
 let d='M'+points.join(' L')
 $('#plot').innerHTML='<small>'+years+' yıl sonunda yıllık net gelir</small><h1><em>'+money(end*.05)+'</em></h1><svg role="img" aria-label="Örnek temettü geliri" viewBox="0 0 660 258" width="100%"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#3fffd1" stop-opacity=".38"/><stop offset="1" stop-color="#3fffd1" stop-opacity="0"/></linearGradient></defs>'+[30,92,154,216].map(y=>'<path stroke="#29394d" stroke-dasharray="5 5" d="M20 '+y+'h620"/>').join('')+'<path fill="url(#g)" d="'+d+'V216H20Z"/><path stroke="#49edc6" stroke-width="4" fill="none" d="'+d+'"/>'+points.map(([x,y],i)=>'<circle fill="#53eaca" cx="'+x+'" cy="'+y+'" r="4"><title>'+i+'. yıl • '+money(data[i]*.05)+'</title></circle>'+(i%Math.max(1,years/5)?'':'<text text-anchor="middle" x="'+x+'" y="246" fill="#a0b4cf">'+i+'</text>')).join('')+'</svg>'
 document.querySelectorAll('[data-y]').forEach(b=>b.classList.toggle('active',+b.dataset.y===years))
}
function render(){
 const key=location.hash.slice(1), stock=/^[A-Z][A-Z0-9]{1,11}$/.test(key)?key:null
 const page=stock?1:['','hisseler','arz','temettu','izleme'].indexOf(key)
 $('nav').innerHTML=tabs.map((t,i)=>'<button class="'+(page===i?'active':'')+'" onclick="location.hash=\''+['','hisseler','arz','temettu','izleme'][i]+'\'">'+t+'</button>').join('')
 main.innerHTML='<div class="row"><div><div class="tag">Borsa İstanbul &nbsp; / &nbsp; Araştırma</div><h1>'+(stock?stock+' · '+(stocks[stock]||'Hisse araştırması'):['Yatırım paneli','Hisse rehberi','Halka arz başvuruları','Temettü planlayıcı','İzleme listem'][page]||'Yatırım paneli')+'</h1></div><small id="clock"></small></div>'
 if(stock){
 const saved=watch(),has=saved.includes(stock)
 main.innerHTML+='<button id="star">'+(has?'★ Listemden çıkar':'☆ İzleme listeme ekle')+'</button><br><br>'
 $('#star').onclick=()=>{try{localStorage.setItem('fp:watch',JSON.stringify(has?saved.filter(x=>x!==stock):[...saved,stock]));render()}catch{alert('Tarayıcı kaydına izin verilmiyor.')}}
 if(stock==='ASELS')main.innerHTML+=aselsan();
 let values=[];try{values=JSON.parse(localStorage.getItem(stock))||[]}catch{}
 main.innerHTML+='<section><div class="row wrap"><h2>Değerleme senaryosu</h2>'+link(tv(stock),'Fiyat ve grafik')+link(tv(stock)+'financials-overview/','Finansallar')+link(tv(stock)+'forecast/','Analist tahminleri')+'</div><p>Son dört çeyrek verilerini girin. Girdiler bu tarayıcıda saklanır. Sanayi şirketleri için basit F/K modeli. Banka ve holdinglerde kullanmayın.</p>'+fields(['Fiyat (₺)','Hisse başına kâr (₺)','Emsal F/K','Satış büyümesi (%)','Net borç / FAVÖK','Net marj (%)'],values)+'</section>'
 calc((p,e,k,g,d,m)=>{
 if(p<=0||e<=0||k<=0)return 'Pozitif fiyat, kâr ve çarpan gerekli. Zarar eden şirketlerde bu model kullanılamaz.'
 try{localStorage.setItem(stock,JSON.stringify([p,e,k,g,d,m]))}catch{}
 const v=e*k,items=[[g>0,g>0?'Satışlar büyüdü.':'Satışlar büyümedi.'],[d<2,d<2?'Net borç FAVÖK’ün iki katının altında.':'Net borç FAVÖK’ün en az iki katı.'],[m>0,m>0?'Net marj pozitif.':'Net marj sıfır veya negatif.']]
 return cards([['Düşük çarpan (−%20)',money(v*.8)],['Model adil değeri',money(v)],['Yüksek çarpan (+%20)',money(v*1.2)]])+'<p>Hisse başına kâr × emsal F/K. Fiyata göre fark %'+((v/p-1)*100).toFixed(1)+'. Bu aralık çarpan duyarlılığını gösterir.</p><h2>Kural tabanlı rapor</h2>'+['Riskler','Güçlü yönler'].map((t,i)=>'<b>'+t+'</b><p>'+(items.filter(x=>+x[0]===i).map(x=>x[1]).join(' ')||'Bu ölçütlerde bulgu yok.')+'</p>').join('')+'<small>FAVÖK pozitif olmalıdır. Eşikler sektöre göre değişebilir.</small>'
 })
 pricePanel(stock)
 }else if(page===4){
 const saved=watch()
 main.innerHTML+='<section><p>Bu tarayıcıda kayıtlı '+saved.length+' hisse · Hisse ekranından ekleyebilir veya çıkarabilirsin.</p>'+(saved.length?list(saved.length,saved.map(c=>[c,stocks[c]||'BIST'])):'<a href="#hisseler">İlk hisseni seç →</a>')+'</section>'
 }else if(page===1)main.innerHTML+='<section><p>Seçili şirketler · Diğer hisseler için üstteki arama alanına BIST kodunu yazın. Kodlar otomatik doğrulanmaz.</p><div class="cards">'+list()+'</div></section>'
 else if(page===2){
 main.innerHTML+='<section><h2>Eşit dağıtım simülasyonu</h2>'+fields(['Bireysel yatırımcıya ayrılan lot','Katılımcı sayısı','Arz fiyatı (₺)'],[10000000,500000,25])+'</section><br><section><h2>'+spk.rows.length+' başvuru · '+link(spkUrl,'SPK')+'</h2><p>Başvuru, onay veya talep toplama anlamına gelmez. Son veri alımı '+new Date(spk.time).toLocaleString('tr-TR')+'</p><input placeholder="Şirket ara" aria-label="Başvuru ara">'+rows()+'</section>'
 calc((a,b,p)=>a>0&&b>0&&p>0?'Tahmini '+Math.floor(a/b)+' lot · '+money(Math.floor(a/b)*p):'Pozitif değerler girin.')
 $('.list').previousElementSibling.oninput=e=>document.querySelectorAll('.list div').forEach(r=>r.style.display=r.textContent.toLocaleLowerCase('tr').includes(e.target.value.toLocaleLowerCase('tr'))?'flex':'none')
 }
 else if(page===3){
 main.innerHTML+='<section><h2>Yeniden yatırım simülasyonu</h2><p>Örnek değerleri değiştirin. Temettü her yılın sonunda yeniden yatırılır. Aylık katkılar yıl sonunda topluca eklenir. Fiyat artışı ve enflasyon hesaba katılmaz.</p>'+fields(['Başlangıç (₺)','Aylık katkı (₺)','Net verim (%)','Süre (yıl)'],[0,500,5,10])+'</section>'
 calc((a,b,r,y)=>{
 if(Math.min(a,b,r)<0||r>100||!Number.isInteger(y)||y<1||y>60)return 'Negatif tutar kullanmayın. Süre 1–60 yıl, verim %0–100 olmalı.'
 let html=''
 for(let i=1;i<=y;i++){a=a*(1+r/100)+12*b;html+='<div class="row">'+i+'. yıl <span>'+money(a)+'</span><em>'+money(a*r/100)+'</em></div>'}
 return cards([['Portföy',money(a)],['Yıllık net gelir',money(a*r/100)],['Aylık ortalama',money(a*r/1200)]])+'<div class="row">Dönem <span>Portföy</span> Yıllık gelir</div><div class="list">'+html+'</div>'
 })
 main.insertAdjacentHTML('afterbegin','<section><h2>Net temettü gelirim</h2><p>Şirketin açıkladığı net tutarı kullanın. Hesap tek ödeme içindir.</p><div class="cards"><label>Lot sayısı<input id="lots" type="number" min="0"></label><label>Hisse başına net ödeme (₺)<input id="net" type="number" min="0" step="any"></label><article><small>Toplam net ödeme</small><b id="total">—</b></article></div></section><br>')
 $('#lots').oninput=$('#net').oninput=()=>{const a=$('#lots').valueAsNumber,b=$('#net').valueAsNumber;$('#total').textContent=Number.isInteger(a)&&a>=0&&b>=0?money(a*b):'—'}
 }else{
 main.innerHTML+='<div class="grid"><section><div class="row wrap"><h2>Temettü projeksiyonu</h2><div>'+[5,10,20].map(y=>'<button data-y="'+y+'" onclick="draw('+y+')">'+y+'Y</button>').join(' ')+'</div></div><div id="plot"></div><div class="row wrap"><small>Örnek · Aylık 500 ₺ katkı · %5 net verim<br>Yıl sonunda katkı ve yeniden yatırım</small><button class="primary" onclick="location.hash=\'temettu\'">Planımı oluştur →</button></div></section><aside><div class="row"><h2>Hisseler</h2><a href="#hisseler">Tümü →</a></div>'+list(6)+'</aside></div><br><section><div class="row"><h2>SPK başvuruları</h2><a href="#arz">Tümü →</a></div><p>Başvuru tarihleri · Son kontrol '+new Date(spk.time).toLocaleString('tr-TR')+'</p>'+rows(4)+'</section>'
 draw(10)
 }
 if(page===0)main.insertAdjacentHTML('afterbegin','<article class="row wrap"><div><small>Finansal inceleme · 2026 / 9 ay</small><b>ASELS · Kâr büyümesi satışları geçti</b></div><a href="#ASELS">Raporu incele →</a></article><br>');tick();window.scrollTo(0,0)
}
function tick(){$('#clock').textContent='İstanbul  •  '+new Date().toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'medium',timeStyle:'short'})}
$('form').onsubmit=e=>{e.preventDefault();let c=$('form input').value.trim().toUpperCase();if(/^[A-Z][A-Z0-9]{1,11}$/.test(c))location.hash=c;else alert('Örnek hisse kodu THYAO')}
window.onhashchange=render;render();setInterval(tick,30000)
