function aselsan(){
 const data=[['Hasılat',117890,151486],['FAVÖK',29408,40555],['Dönem kârı',15033,26350],['Özsermaye',313011,340068],['Toplam varlıklar',536532,618871]]
 const bars=data.map(([name,a,b],i)=>`
 ${i===3?'<h3>Aralık 2025 → Eylül 2026</h3>':''}
 <div class="row"><b>${name}</b><em>+%${(100*(b/a-1)).toFixed(1).replace('.',',')}</em></div>
 <div class="bar" style="width:${92*a/b}%">${a.toLocaleString('tr-TR')}</div>
 <div class="bar current">${b.toLocaleString('tr-TR')}</div>`).join('')
 return `<section><div class="tag">ASELS · 30 Eylül 2026 · Sabit dönem raporu</div><h2>Kâr büyümesi satışları geçti</h2>
 <div class="grid"><div><small>Milyon TL · Gri 2025, turkuaz 2026 · Her gösterge kendi ölçeğinde</small>
 <h3>Ocak–Eylül karşılaştırması</h3>${bars}</div>
 <div><h3><em>Kârlılık</em></h3><p>Dokuz aylık FAVÖK marjı %24,9’dan %26,8’e yükseldi. Her 100 TL satıştan yaklaşık 1,9 TL daha fazla FAVÖK elde edildi.</p>
 <h3><strong>İzlenecek risk</strong></h3><p>Varlıklar özsermayeden hızlı büyüdü. Özsermayenin varlıklardaki payı %58,3’ten %54,9’a geriledi. Yükümlülüklerin vadesi ve finansman maliyeti ayrıca incelenmeli.</p>
 <small>Bu dönemsel inceleme otomatik yenilenmez. Dokuz aylık kârı yıllık hisse başına kâr alanında kullanmayın.</small><br>
 ${link('https://www.aselsan.com/tr/yatirimci-iliskileri/finansal-gostergeler','Gelir tablosu')}<br>
 ${link('https://cdn.aselsan.com/aselsanweb-prod/documents/investor-relations/reports/bilgi-notu/tr/report-bilgi-notu-bilgi-notu-2026-09-2026-tr.pdf#page=5','Bilanço · s. 5')}</div></div></section><br>`
}
function prices(raw){
 const points=new Map()
 const lines=raw.trim().split(/\r?\n/)
 if(/^(date|tarih)[;,]/i.test(lines[0]))lines.shift()
 for(const line of lines){
 const parts=line.trim().split(line.includes(';')?';':',')
 const day=parts[0],price=Number(parts[1]?.replace(',','.'))
 if(parts.length!==2||!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||!(price>0&&price<1e10)||points.has(day))throw Error('Tarihleri, tekrarları ve fiyatları kontrol edin.')
 points.set(day,price)
 }
 if(points.size<2||points.size>10000)throw Error('2 ile 10.000 satır arasında veri seçin.')
 return [...points].sort(([a],[b])=>a.localeCompare(b))
}
function pricePanel(stock){
 const panel=document.createElement('section')
 panel.innerHTML=`<div class="row wrap"><h2>${stock} · Kapanış grafiği</h2>${link(tv(stock),'Piyasa fiyatı')}</div>
 <p>Bu hisseye ait iki sütunlu CSV seçin. Örnek satır <code>2026-01-05;125,50</code>. Dosya yalnızca cihazınızda işlenir. Hisse kodu doğrulanmaz.</p>
 <input aria-label="Kapanış verisi" type="file" accept=".csv"><div class="out" aria-live="polite"></div>`
 main.append(document.createElement('br'),panel)
 const out=panel.querySelector('.out')
 panel.querySelector('input').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 try{
 if(f.size>1000000)throw Error('En fazla 1 MB yükleyin.')
 const all=prices(await f.text())
 function show(n){
 const pts=all.slice(-n),v=pts.map(p=>p[1]),low=Math.min(...v),high=Math.max(...v),last=v.at(-1)
 const path=v.map((x,i)=>[10+780*i/(v.length-1),high===low?110:210-200*(x-low)/(high-low)]).join(' ')
 out.innerHTML=cards([['Son kapanış',money(last)],['Dönem değişimi','%'+((last/v[0]-1)*100).toLocaleString('tr-TR',{maximumFractionDigits:2})],['En düşük / yüksek',money(low)+' / '+money(high)]])+[20,60,0].map(x=>'<button class="'+(x===n?'active':'')+'">'+(x?'Son '+x:'Tümü')+'</button>').join(' ')+`
 <svg viewBox="0 0 800 220" width="100%" role="img" aria-label="Kapanışlar"><polyline fill="none" stroke="#4ae4bf" stroke-width="3" points="${path}"/></svg>
 <div class="row"><small>${pts[0][0]}</small><b></b><small>${pts.at(-1)[0]}</small></div><input aria-label="Kapanış günü" type="range" min="0" max="${v.length-1}" value="${v.length-1}"><small>${v.length} gözlem · Temettü ve bölünme düzeltmesi yapılmaz.</small>`
 out.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>show([20,60,0][i]))
 const slider=out.querySelector('input')
 slider.oninput=()=>{const i=+slider.value;out.querySelector('.row b').textContent=pts[i][0]+' · '+money(v[i])}
 slider.oninput()
 }
 show(0)
 }catch(err){out.textContent=err.message}
 }
}
