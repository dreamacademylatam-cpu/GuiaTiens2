import { products } from './products.js';

const { useState, useMemo } = React;

const conditionsRef = [
  { id: '', name: 'Todas' },
  { id: 'inmunidad', name: '🛡️ Inmunidad' },
  { id: 'peso', name: '⚖️ Peso' },
  { id: 'gastritis', name: '🫃 Gastritis' },
  { id: 'vph', name: '🦠 VPH' },
  { id: 'diabetes', name: '🩸 Diabetes' },
  { id: 'osteoporosis', name: '🦴 Huesos' },
  { id: 'cardiovascular', name: '❤️ Cardiovascular' },
  { id: 'articulaciones', name: '🦵 Articulaciones' },
  { id: 'energia', name: '⚡ Energía' },
  { id: 'salud-bucal', name: '🦷 Salud bucal' },
];

function safeGetProduct(key) {
  const p = products?.[key];
  return (p && typeof p === 'object') ? p : null;
}

const treatments = [
  {
    name: "Osteoporosis Completo",
    icon: "🦴",
    products: ["viokal","colageno","teTianshi"],
    costAfiliado: 264.00,
    costPublico: 343.00,
    protocol: "Viokal 1/día + Colágeno 1/día + Té Tianshi 1L",
    duration: "6-12 meses",
    schedule: ["7am Colágeno", "8:30am Viokal", "Durante el día: Té 1L"],
    tips: "Ejercicio bajo impacto."
  },
  {
    name: "Gastritis y Úlcera",
    icon: "🫃",
    products: ["chitosan","aceiteShaji"],
    costAfiliado: 358.50,
    costPublico: 466.05,
    protocol: "Chitosa 6/día + Shaji 2/día",
    duration: "4-8 semanas",
    schedule: ["7:30am Chitosa 2", "1:30pm Shaji 1", "7:30pm Chitosa 2", "10pm Chitosa 2"],
    tips: "Evitar picantes y alcohol."
  }
];

function App(){
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('productos');
  const [selectedCondition, setSelectedCondition] = useState('');
  const [showPublicPrice, setShowPublicPrice] = useState(false);

  const categories = [
    { id: 'todos', name: 'Todos' },
    { id: 'suplementos', name: 'Suplementos' },
    { id: 'bebidas', name: 'Bebidas' },
    { id: 'cuidadoPersonal', name: 'Cuidado personal' },
  ];

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return Object.entries(products).filter(([key, p]) => {
      const inCat = selectedCategory==='todos' || p.category===selectedCategory;
      const inTerm = !term || (p.name+' '+p.codigo+' '+(p.ingredients||'')+' '+(p.benefits||[]).join(' ')).toLowerCase().includes(term);
      const inCond = !selectedCondition || (p.conditions||[]).includes(selectedCondition);
      return inCat && inTerm && inCond;
    });
  }, [selectedCategory, searchTerm, selectedCondition]);

  const formatPrice = (p) => `S/ ${(showPublicPrice ? p.pricePublico : p.priceAfiliado).toFixed(2)}`;

  const compartirProducto = (key) => {
    const p = safeGetProduct(key); if(!p) return alert('Producto no encontrado.');
    const price = formatPrice(p);
    let msg = `🌟 *PRODUCTO TIENS PERÚ* 🌟\n\n*${p.name}*\n📝 Código: ${p.codigo}\n💰 Precio: ${price}\n⭐ Puntos: ${p.puntos}\n\n✨ *BENEFICIOS:*\n`;
    (p.benefits||[]).forEach(b=> msg += `• ${b}\n`);
    const url = 'https://wa.me/?text='+encodeURIComponent(msg);
    window.open(url,'_blank');
  };

  const generarPDFProducto = (key) => {
    const p = safeGetProduct(key); if(!p) return alert('Producto no encontrado.');
    const price = formatPrice(p);
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${p.name}</title>
    <style>body{font-family:Arial;margin:40px} .h{background:linear-gradient(135deg,#10b981,#3b82f6);color:#fff;padding:24px;border-radius:12px;margin-bottom:24px}</style>
    </head><body>
    <div class="h"><h1>${p.name}</h1><p>Código ${p.codigo} • ${price}</p></div>
    <h3>Beneficios</h3><ul>${(p.benefits||[]).map(b=>`<li>${b}</li>`).join('')}</ul>
    </body></html>`;
    const w = window.open('','_blank'); w.document.write(html); w.document.close(); w.print();
  };

  const compartirTratamiento = (t) => {
    let msg = `🌟 *TRATAMIENTO TIENS* 🌟\n\n${t.icon} *${t.name}*\n\n`;
    msg += `💰 *Precio ${showPublicPrice?'Público':'Afiliado'}:* S/ ${(showPublicPrice?t.costPublico:t.costAfiliado).toFixed(2)}/mes\n`;
    msg += `\n📦 *PRODUCTOS:*\n`;
    t.products.forEach(k=>{
      const p = safeGetProduct(k);
      if(p){
        const price = showPublicPrice? p.pricePublico : p.priceAfiliado;
        msg += `• ${p.name} (${p.codigo}) - S/ ${price.toFixed(2)}\n`;
      } else {
        msg += `• ${k} (no encontrado)\n`;
      }
    });
    msg += `\n📋 *PROTOCOLO:*\n${t.protocol}\n\n⏱️ *Duración:* ${t.duration}\n`;
    const url='https://wa.me/?text='+encodeURIComponent(msg);
    window.open(url,'_blank');
  };

  const generarPDFTratamiento = (t) => {
    const price = showPublicPrice? t.costPublico : t.costAfiliado;
    const items = t.products.map(k=>{
      const p = safeGetProduct(k);
      if(!p) return `<div class="product-item"> ${k} (no encontrado) </div>`;
      const pp = showPublicPrice? p.pricePublico : p.priceAfiliado;
      return `<div class="product-item"><span><b>${p.name}</b> (${p.codigo})</span><span>S/ ${pp.toFixed(2)}</span></div>`;
    }).join('');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${t.name}</title>
    <style>body{font-family:Arial;margin:40px} .h{background:linear-gradient(135deg,#10b981,#3b82f6);color:#fff;padding:24px;border-radius:12px;margin-bottom:24px} .product-item{display:flex;justify-content:space-between;background:#eef;padding:8px 12px;margin:6px 0;border-radius:8px}</style>
    </head><body>
      <div class="h"><h1>${t.icon} ${t.name}</h1><p>Precio ${showPublicPrice?'Público':'Afiliado'}: S/ ${price.toFixed(2)}/mes</p><p>Duración: ${t.duration}</p></div>
      <h3>Productos incluidos</h3>${items}
      <h3>Protocolo</h3><p>${t.protocol}</p>
    </body></html>`;
    const w = window.open('','_blank'); w.document.write(html); w.document.close(); w.print();
  };

  const formatPts = (v)=> `${v} pts`;

  return React.createElement('div',{className:'min-h-screen p-4'},
    React.createElement('div',{className:'max-w-7xl mx-auto'},
      React.createElement('div',{className:'bg-gradient-to-r from-green-600 to-blue-600 rounded-xl shadow-2xl p-6 mb-6 text-white'},
        React.createElement('h1',{className:'text-4xl font-bold'},"Guía TIENS Perú 2025"),
        React.createElement('p',null,"Comparte por WhatsApp o genera PDF"),
        React.createElement('div',{className:'mt-3 flex gap-2'},
          React.createElement('input',{className:'w-full px-3 py-2 rounded text-gray-800', placeholder:'Buscar por nombre, código, ingrediente o beneficio...', value:searchTerm, onChange:e=>setSearchTerm(e.target.value)}),
        ),
        React.createElement('div',{className:'mt-3 flex gap-2'},
          React.createElement('button',{onClick:()=>setShowPublicPrice(false),className:`px-3 py-1 rounded ${!showPublicPrice?'bg-white text-green-600':'bg-white/20'}`},'Afiliado'),
          React.createElement('button',{onClick:()=>setShowPublicPrice(true),className:`px-3 py-1 rounded ${showPublicPrice?'bg-white text-green-600':'bg-white/20'}`},'Público')
        )
      ),

      React.createElement('div',{className:'bg-white rounded-xl shadow p-3 mb-4 flex gap-2'},
        React.createElement('button',{onClick:()=>setActiveTab('productos'), className:`flex-1 py-2 rounded ${activeTab==='productos'?'bg-green-600 text-white':'bg-gray-100'}`},'Productos'),
        React.createElement('button',{onClick:()=>setActiveTab('tratamientos'), className:`flex-1 py-2 rounded ${activeTab==='tratamientos'?'bg-blue-600 text-white':'bg-gray-100'}`},'Tratamientos'),
      ),

      activeTab==='productos' ? React.createElement(React.Fragment,null,
        React.createElement('div',{className:'bg-white rounded-xl shadow p-4 mb-4'},
          React.createElement('div',null,
            React.createElement('p',{className:'text-sm text-gray-600 mb-2'},'Categorías:'),
            React.createElement('div',{className:'flex flex-wrap gap-2'},
              categories.map(c=>React.createElement('button',{key:c.id,onClick:()=>setSelectedCategory(c.id),className:`px-3 py-1 rounded-full text-sm ${selectedCategory===c.id?'bg-green-600 text-white':'bg-gray-100'}`},c.name))
            ),
            React.createElement('p',{className:'text-sm text-gray-600 my-2'},'Condiciones:'),
            React.createElement('div',{className:'flex flex-wrap gap-2'},
              conditionsRef.map(c=>React.createElement('button',{key:c.id,onClick:()=>setSelectedCondition(c.id),className:`px-3 py-1 rounded-full text-sm ${selectedCondition===c.id?'bg-blue-600 text-white':'bg-gray-100'}`},c.name))
            )
          )
        ),
        React.createElement('div',{className:'grid lg:grid-cols-2 gap-6'},
          React.createElement('div',{className:'space-y-3'},
            React.createElement('h2',{className:'text-2xl font-bold text-gray-800'},`Catálogo (${filteredProducts.length})`),
            React.createElement('div',{className:'space-y-3 max-h-[700px] overflow-y-auto pr-2'},
              filteredProducts.map(([key,p])=>React.createElement('div',{key, className:'bg-white rounded-lg p-4 border-2 border-gray-200 hover:shadow cursor-pointer'},
                React.createElement('div',{onClick:()=>setSelectedProduct(key)},
                  React.createElement('div',{className:'flex gap-2 mb-1'},
                    React.createElement('span',{className:'text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded font-bold'},p.codigo),
                    React.createElement('span',{className:'text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded'},`${p.puntos} pts`),
                  ),
                  React.createElement('h3',{className:'font-bold text-lg text-green-700'},p.name),
                  React.createElement('p',{className:'text-xl text-purple-600 font-bold'},formatPrice(p)),
                  React.createElement('div',{className:'flex flex-wrap gap-1 my-2'},
                    (p.benefits||[]).slice(0,2).map((b,i)=>React.createElement('span',{key:i,className:'text-xs bg-green-50 text-green-700 px-2 py-1 rounded'},'✓ '+b))
                  )
                ),
                React.createElement('div',{className:'grid grid-cols-2 gap-2 mt-2'},
                  React.createElement('button',{onClick:(e)=>{e.stopPropagation(); compartirProducto(key);}, className:'bg-green-600 text-white py-2 rounded'},'WhatsApp'),
                  React.createElement('button',{onClick:(e)=>{e.stopPropagation(); generarPDFProducto(key);}, className:'bg-blue-600 text-white py-2 rounded'},'PDF')
                )
              ))
            )
          ),
          React.createElement('div',null,
            selectedProduct ? ( ()=>{
              const p = safeGetProduct(selectedProduct);
              if(!p) return React.createElement('div',{className:'bg-white rounded-xl shadow p-12 text-center'},'No encontrado');
              return React.createElement('div',{className:'bg-white rounded-xl shadow p-6 sticky top-4'},
                React.createElement('span',{className:'text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold'},p.codigo),
                React.createElement('h2',{className:'text-2xl font-bold text-green-700 mt-2'},p.name),
                React.createElement('p',{className:'text-2xl text-purple-600 font-bold mt-1'},formatPrice(p)),
                React.createElement('p',{className:'text-sm text-gray-600'},p.presentation||''),
                React.createElement('div',{className:'bg-green-50 p-3 rounded my-3'},
                  React.createElement('h4',{className:'font-bold mb-2'},'✨ Beneficios'),
                  React.createElement('ul',null,(p.benefits||[]).map((b,i)=>React.createElement('li',{key:i},'• '+b)))
                )
              );
            })()
            : React.createElement('div',{className:'bg-white rounded-xl shadow p-12 text-center sticky top-4'},'Selecciona un producto')
          )
        )
      )
      :
      React.createElement('div',{className:'space-y-4'},
        React.createElement('h2',{className:'text-2xl font-bold text-gray-800 mb-2'},'Protocolos Especializados'),
        React.createElement('div',{className:'grid md:grid-cols-1 lg:grid-cols-2 gap-4'},
          treatments.map((t,idx)=>React.createElement('div',{key:idx,className:'bg-white rounded-xl p-5 border-2 border-gray-200 hover:border-blue-500 transition-all'},
            React.createElement('div',{className:'flex justify-between mb-3'},
              React.createElement('h3',{className:'font-bold text-xl text-blue-700'},`${t.icon} ${t.name}`),
              React.createElement('div',{className:'text-right'},
                React.createElement('p',{className:'text-lg font-bold text-purple-600'},`S/ ${(showPublicPrice?t.costPublico:t.costAfiliado).toFixed(2)}`),
                React.createElement('p',{className:'text-xs text-gray-500'},'/mes')
              )
            ),
            React.createElement('div',{className:'mb-2'},
              React.createElement('p',{className:'text-sm font-semibold mb-1'},'Productos:'),
              React.createElement('div',{className:'flex flex-wrap gap-2'},
                t.products.map(k=>{
                  const p = safeGetProduct(k);
                  return React.createElement('span',{key:k,className:`text-xs px-2 py-1 rounded-full ${p?'bg-blue-100 text-blue-900':'bg-red-100 text-red-800'}`},
                    p ? p.codigo : (k+' • falta en catálogo')
                  );
                })
              )
            ),
            React.createElement('div',{className:'bg-gray-50 p-3 rounded mb-2'},
              React.createElement('p',{className:'text-sm font-semibold mb-1'},'Protocolo:'),
              React.createElement('p',{className:'text-sm'},t.protocol)
            ),
            React.createElement('div',{className:'bg-green-50 p-3 rounded mb-3 border border-green-200'},
              React.createElement('p',{className:'text-sm font-semibold mb-1'},'Horarios:'),
              t.schedule.map((s,i)=>React.createElement('p',{key:i,className:'text-xs text-gray-700'},s))
            ),
            React.createElement('div',{className:'flex gap-2'},
              React.createElement('button',{onClick:()=>compartirTratamiento(t), className:'flex-1 bg-green-600 text-white py-2 rounded'},'WhatsApp'),
              React.createElement('button',{onClick:()=>generarPDFTratamiento(t), className:'flex-1 bg-blue-600 text-white py-2 rounded'},'PDF')
            )
          ))
        )
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(React.createElement(App));
