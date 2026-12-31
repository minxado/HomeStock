import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths = {
  home:'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  box:'m3 7 9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4M12 11v10M7.5 5l9 4',
  list:'M9 5H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V7a2 2 0 0 0-2-2h-3 M9 3h6v4H9z M8 12h8M8 16h6',
  settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M9 3h6l.6 2.6 2 .9L20 6l2 4-1.9 2 .1 2 1.6 2-2 4-2.6-.7-1.7.8L15 22H9l-.6-2.4-1.7-.8-2.5.8-2-4 1.7-2v-2L2 10l2-4 2.4.5 2-.9z',
  chevron:'m9 18 6-6-6-6', down:'m6 9 6 6 6-6', arrow:'M4 12h15m-6-6 6 6-6 6', back:'M20 12H5m6-6-6 6 6 6',
  plus:'M12 5v14M5 12h14', users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm7 .2a4 4 0 0 1 0 7.6',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm2-2v4m10-4v4M3 10h18', 
  cart:'M2 3h3l3 12h11l3-8H6m3 12a1 1 0 1 0 0 .01m9-.01a1 1 0 1 0 0 .01',
  bag:'M5 7h14l2 14H3z M8 9V6a4 4 0 0 1 8 0v3',
  check:'m5 12 4 4L19 6', clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-16v6l4 2',
  spark:'M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10z',
  search:'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zm5.5 13 5 5', close:'m6 6 12 12M6 18 18 6',
  edit:'m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4', archive:'M3 4h18v5H3z M5 9v11h14V9m-10 4h6',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z', key:'M15 3a6 6 0 0 0-5.5 8.5L3 18v3h4v-3h3v-3l2-2A6 6 0 1 0 15 3z', 
  alert:'M12 3 1.8 21h20.4zM12 9v5m0 3v.1', logout:'M10 3H4v18h6m4-14 5 5-5 5m-5-5h10', layers:'m12 3 10 5-10 5-10-5zm-10 9 10 5 10-5M2 16l10 5 10-5',
} as const
type Glyph = keyof typeof paths
function Icon({ name, size = 20 }: { name: Glyph; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className="shrink-0"><path d={paths[name]} /></svg>
}
function Logo() {
  return <span className="inline-flex items-center gap-2.5 font-heading text-[23px] font-extrabold tracking-[-.055em]"><span className="grid size-9 place-items-center rounded-[11px] bg-[#315842] text-white"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7v8.5H3.5z"/><path d="M9 14.5h6m-6 0v5m6-5v5"/></svg></span>HomeStock</span>
}
function PantryArt() {
  return <svg aria-hidden="true" viewBox="0 0 420 256" className="h-full w-full">
    <defs><pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M1 1h.2m3 3h.2" stroke="#fff" opacity=".2" strokeLinecap="round"/></pattern></defs>
    <circle cx="239" cy="129" r="108" fill="#426651"/><circle cx="239" cy="129" r="108" fill="url(#grain)"/>
    <path d="M79 219h287" stroke="#789584" strokeWidth="1.5" strokeLinecap="round"/>
    <g fill="none" stroke="#a8c397" strokeWidth="2"><path d="M109 80v20m-10-10h20M351 49v22m-11-11h22M365 129v13m-6-6h12M69 151v12m-6-6h12"/><circle cx="145" cy="45" r="3"/><circle cx="325" cy="96" r="2"/></g>
    <g transform="rotate(-12 183 134)"><path fill="#df9b72" d="M150 71h66l9 15v110h-75z"/><path fill="#b46e50" d="m216 71 14 15v110h-14z"/><path fill="#f5c3a1" d="M151 71h65l-8-13h-51z"/><path fill="#f8e2bc" d="M160 104h46v54h-46z"/><path d="M183 148v-33m0 13c-8 0-11-4-12-8 8 0 12 4 12 8zm0 7c7 0 11-4 12-8-8 0-12 3-12 8z" fill="none" stroke="#9d6b48" strokeWidth="2" strokeLinecap="round"/></g>
    <g transform="rotate(12 280 133)"><path fill="#e0b96c" d="M256 53h35l-2 31 15 25v87h-61v-87l15-25z"/><path fill="#f1d394" d="M249 112h48v45h-48z"/><path d="M264 145c0-10 5-19 13-24 7 10 6 22-4 25z" fill="#7b905e"/><path fill="#748c68" d="M253 46a4 4 0 0 1 4-4h33a4 4 0 0 1 4 4v13h-41z"/><path d="M260 47v7m7-7v7m7-7v7m7-7v7m7-7v7" stroke="#abb895"/></g>
    <g><path d="M312 169q-1-44 25-57-1 26-25 57" fill="#9eb888"/><path d="M315 161q14-30 43-31-13 21-43 31" fill="#bacd9c"/><path d="M317 169q-18-25-11-48 17 17 11 48" fill="#7a9a71"/></g>
    <path d="M112 155h231l-15 51q-4 12-17 12H144q-13 0-17-12z" fill="#ce9364"/><path d="M112 155h231l-8 23H119z" fill="#e8b283"/><rect x="106" y="151" width="243" height="13" rx="6" fill="#f1c498"/>
    <path d="M148 187h159m-154 11h149m-144 10h139" stroke="#a76c46" strokeWidth="1.5" strokeLinecap="round" opacity=".65"/>
    <rect x="205" y="177" width="47" height="26" rx="5" fill="#f3d4a9"/><path d="M221 188l7-5 7 5v9h-14z" fill="none" stroke="#80583e" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
}

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#315842] px-4 text-sm font-bold text-white hover:bg-[#244533] active:bg-[#193725] disabled:cursor-not-allowed disabled:bg-[#53665a]'
const secondary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-panel px-4 text-sm font-bold text-ink hover:bg-mist active:bg-mist'
const plain = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-2 text-sm font-bold text-leaf hover:bg-mist'
const card = 'rounded-[20px] border border-line bg-panel shadow-[0_2px_5px_#25362705]'
const fieldBase = 'min-h-11 w-full rounded-xl border bg-panel px-3 text-sm text-ink placeholder:text-muted'
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)
type Product = { id: string; name: string; category: string; unit: string; note: string; archived?: boolean }
type Entry = { pid: string; quantity: number; checked?: boolean }
type Shopping = { id: string; name: string; status: 'ready'|'shopping'|'done'; entries: Entry[]; archived?: boolean }
type Activity = { id: string; icon: Glyph; title: string; detail: string; date: number }
type Tab = 'Inicio'|'Catálogo'|'Listas'
type Modal = { kind: string; key?: string; pid?: string; from?: string }
const initialProducts: Product[] = [
  ['Arroz integral','Despensa','bolsa'],['Leche','Refrigerados','litro'],['Tomates','Frutas y verduras','pieza'],['Pan integral','Despensa','paquete'],['Café molido','Despensa','bolsa'],['Jabón para ropa','Limpieza','botella'],['Huevos','Refrigerados','docena'],['Manzanas','Frutas y verduras','pieza'],['Yogur natural','Refrigerados','vaso'],['Pasta','Despensa','paquete'],['Esponjas','Limpieza','paquete'],['Aceite de oliva','Despensa','botella'],
].map(([name, category, unit], i) => ({id:`p${i}`,name,category,unit,note:''}))
const initialLists: Shopping[] = [
  {id:'l1',name:'Supermercado de la semana',status:'shopping',entries:[0,1,2,3,6,7,9,11].map((n,i)=>({pid:`p${n}`,quantity:i===2?4:1,checked:i<5}))},
  {id:'l2',name:'Compras de limpieza',status:'ready',entries:[5,10,11,3].map(n=>({pid:`p${n}`,quantity:1}))},
]
const dateFormat = new Intl.DateTimeFormat('es-419',{weekday:'long',day:'numeric',month:'long'})
const relative = new Intl.RelativeTimeFormat('es-419',{numeric:'auto'})
const activityDate = (stamp:number) => {
  const day = (n:number) => { const x = new Date(n); return Date.UTC(x.getFullYear(),x.getMonth(),x.getDate()) }
  return relative.format((day(stamp)-day(Date.now()))/86400000,'day')
}
const initialActivity: Activity[] = [
  {id:'a1',icon:'box',title:'Se agregó Arroz integral',detail:'Mariana · Catálogo',date:Date.now()},
  {id:'a2',icon:'list',title:'Se creó Supermercado de la semana',detail:'Diego · Listas',date:Date.now()-86400000},
  {id:'a3',icon:'users',title:'Diego se unió al hogar',detail:'Familia Rivera · Hogar',date:Date.now()-172800000},
]
const nav: {name:Tab; icon:Glyph}[] = [{name:'Inicio',icon:'home'},{name:'Catálogo',icon:'box'},{name:'Listas',icon:'list'}]
const statusText = { ready:'Pendiente', shopping:'En curso', done:'Completada' }
const done = (l:Shopping) => l.entries.filter(x=>x.checked).length

function Tile({icon, tone='green', size='normal'}:{icon:Glyph;tone?:'green'|'peach'|'cream';size?:'normal'|'small'}) {
  const tones = {green:'bg-mist text-leaf',peach:'bg-[#f8ebe1] text-[#8a5033]',cream:'bg-[#f6efdb] text-[#765b27]'}
  return <span className={`grid shrink-0 place-items-center rounded-xl ${size==='small'?'size-9':'size-11'} ${tones[tone]}`}><Icon name={icon} size={size==='small'?17:21}/></span>
}
function Empty({icon,title,description,action}:{icon:Glyph;title:string;description:string;action?:ReactNode}) {
  return <div className="grid justify-items-center gap-3 px-5 py-9 text-center"><Tile icon={icon}/><h3 className="font-heading text-lg font-extrabold">{title}</h3><p className="max-w-xs text-sm leading-6 text-muted">{description}</p>{action}</div>
}
function Field({label,name,value,defaultValue,onChange,placeholder,type='text',error,required=false,inputMode}:{label:string;name:string;value?:string;defaultValue?:string;onChange?:(value:string)=>void;placeholder?:string;type?:string;error?:string;required?:boolean;inputMode?:'numeric'}) {
  return <label className="grid gap-1.5 text-sm font-bold">{label}<span className="relative"><input name={name} type={type} inputMode={inputMode} value={value} defaultValue={defaultValue} onChange={onChange?e=>onChange(e.target.value):undefined} placeholder={placeholder} required={required} aria-invalid={!!error} aria-describedby={error?`${name}-error`:undefined} className={`${fieldBase} ${error?'border-danger pr-10 outline-danger focus:outline-2 focus:outline-offset-0':'border-line focus-visible:outline-leaf'}`}/>{error&&<span className="pointer-events-none absolute right-3 top-3 text-danger"><Icon name="alert" size={18}/></span>}</span>{error&&<span className="font-medium text-danger" id={`${name}-error`}>{error}</span>}</label>
}
function Dialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{const node=ref.current;node?.showModal();return()=>node?.close()},[])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}} className="fixed inset-x-0 bottom-0 m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-auto rounded-t-3xl border border-line bg-panel p-5 text-ink backdrop:bg-[#101d16]/50 sm:inset-0 sm:m-auto sm:max-w-lg sm:rounded-[24px] sm:p-7"><div className="mb-5 flex items-center justify-between gap-4"><h2 id="dialog-title" className="font-heading text-xl font-extrabold">{title}</h2><button type="button" className={`${plain} min-w-11`} aria-label="Cerrar" onClick={close}><Icon name="close"/></button></div>{children}</dialog>
}
function ListRow({list,onClick}:{list:Shopping;onClick:()=>void}) {
  return <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-mist"><Tile icon={list.status==='done'?'check':list.status==='shopping'?'cart':'bag'} tone={list.status==='ready'?'peach':'green'}/><span className="min-w-0 flex-1"><span className="block text-sm font-bold sm:text-[15px]">{list.name}</span><span className="mt-0.5 block text-sm text-muted">{list.entries.length?`${done(list)} de ${list.entries.length} productos`:'Sin productos'}</span></span><span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-bold min-[390px]:inline ${list.status==='ready'?'bg-[#f6efdb] text-[#765b27]':'bg-mist text-leaf'}`}>{statusText[list.status]}</span><span className="text-muted"><Icon name="chevron" size={17}/></span></button>
}

export default function App() {
  const [products,setProducts]=useState(initialProducts)
  const [lists,setLists]=useState(initialLists)
  const [categories,setCategories]=useState(['Despensa','Refrigerados','Frutas y verduras','Limpieza'])
  const [activity,setActivity]=useState(initialActivity)
  const [house,setHouse]=useState('Familia Rivera')
  const [members,setMembers]=useState(['Mariana','Diego'])
  const [person,setPerson]=useState('Mariana')
  const [auth,setAuth]=useState('active')
  const [tab,setTab]=useState<Tab>('Inicio')
  const [modal,setModal]=useState<Modal|null>(null)
  const [dark,setDark]=useState(false)
  const [query,setQuery]=useState('')
  const [category,setCategory]=useState('')
  const [listId,setListId]=useState('')
  const [toast,setToast]=useState('')
  const [formError,setFormError]=useState('')
  const [quantity,setQuantity]=useState('1')
  const [busy,setBusy]=useState(false)
  const [listFilter,setListFilter]=useState('')
  const [demoError,setDemoError]=useState(false)
  const toastTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
  const authTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined)
  useEffect(()=>()=>{clearTimeout(toastTimer.current);clearTimeout(authTimer.current)},[])
  const notify=(message:string)=>{setToast(message);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),4500)}
  const log=(icon:Glyph,title:string,section:string)=>setActivity(a=>[{id:id(),icon,title,detail:`${person} · ${section}`,date:Date.now()},...a])
  const open=(kind:string,key?:string,pid?:string,from?:string)=>{setFormError('');setQuantity('1');setModal({kind,key,pid,from})}
  const close=()=>modal?.from?open(modal.from,modal.key):setModal(null)
  const navigate=(next:Tab)=>{setTab(next);setListId('');window.scrollTo(0,0)}
  const showList=(key:string)=>{setTab('Listas');setListId(key);window.scrollTo(0,0)}
  const liveProducts=products.filter(p=>!p.archived)
  const liveLists=lists.filter(l=>!l.archived)
  const currentList=liveLists.find(l=>l.id===listId)
  const selected=products.find(p=>p.id===modal?.key)
  const selectedList=lists.find(l=>l.id===modal?.key)
  const quantityError=quantity!==''&&(!/^\d+$/.test(quantity)||!Number.isSafeInteger(Number(quantity)))?'Escribe un número entero mayor o igual a 0.':''
  const matching=liveProducts.filter(p=>(!category||p.category===category)&&p.name.toLocaleLowerCase('es').includes(query.trim().toLocaleLowerCase('es')))
  const updateList=(key:string,fn:(item:Shopping)=>Shopping)=>setLists(ls=>ls.map(l=>l.id===key?fn(l):l))
  const submit=(fn:(data:FormData)=>void)=>(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();fn(new FormData(e.currentTarget))}
  const val=(d:FormData,k:string)=>String(d.get(k)??'').trim()
  const button=(text:string,action:()=>void,icon?:Glyph,style=primary)=><button type="button" onClick={action} className={style}>{icon&&<Icon name={icon} size={18}/>} {text}</button>
  const finishHouse=(name:string,joined:boolean)=>{setHouse(name);setMembers(joined?[person,'Diego']:[person]);setProducts(joined?initialProducts:[]);setCategories(['Despensa','Refrigerados','Frutas y verduras','Limpieza']);setLists(joined?initialLists:[]);setActivity([]);setQuery('');setCategory('');setListFilter('');setModal(null);navigate('Inicio');notify(joined?'¡Ya eres parte del hogar!':'¡Tu hogar está listo!')}
  const enterDemo=()=>{setPerson('Mariana');setAuth('active');finishHouse('Familia Rivera',true);setActivity(initialActivity);setToast('')}
  const productForm=modal?.kind==='product' || modal?.kind==='edit'
  const inHouse=auth==='active'&&!!house
  const modalTitles:Record<string,string>={product:'Agregar producto',edit:'Editar producto',details:'Detalle del producto',archiveProduct:'¿Archivar producto?',newList:'Crear lista',addEntry:'Agregar producto a la lista',quantity:'Cambiar cantidad',archiveList:'¿Archivar lista?',homeSettings:'Configuración del hogar',account:'Configuración de la cuenta',categories:'Categorías',create:'Crear un hogar',join:'Unirme a un hogar',system:'Sistema de diseño',activity:'Actividad del hogar'}
  const formFooter=(label:string,disabled=false)=><div className="mt-2 flex flex-wrap justify-end gap-2">{button('Cancelar',close,undefined,secondary)}<button className={primary} disabled={disabled}>{label}</button></div>
  const sectionLabel='text-[12px] font-bold uppercase tracking-[.15em] text-leaf'
  const activityRow=(a:Activity)=><div key={a.id} className="flex items-center gap-3 px-0 py-3"><Tile icon={a.icon} size="small" tone={a.icon==='list'?'peach':a.icon==='users'?'cream':'green'}/><div className="min-w-0 flex-1"><p className="text-sm font-bold">{a.title}</p><p className="mt-0.5 text-sm text-muted">{a.detail}</p></div><span className="shrink-0 text-right text-sm capitalize text-muted">{activityDate(a.date)}</span></div>
  const pageTitle=(title:string,subtitle:string,action?:ReactNode)=><div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h1 className="font-heading text-3xl font-extrabold tracking-[-.05em] sm:text-[38px]">{title}</h1><p className="mt-1 text-sm text-muted sm:text-base">{subtitle}</p></div>{action}</div>
  return <div data-theme={dark?'oscuro':'claro'} className="min-h-dvh bg-paper font-sans text-ink">
    {inHouse ? <div className="min-h-dvh md:pl-[228px] xl:pl-[246px]">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[228px] flex-col border-r border-line bg-panel px-5 pb-5 pt-7 md:flex xl:w-[246px] xl:px-6">
        <div className="px-2"><Logo/></div>
        <button onClick={()=>open('homeSettings')} className="mb-9 mt-10 flex min-h-14 w-full items-center gap-2.5 rounded-xl border border-line bg-paper px-2.5 py-2 text-left hover:bg-mist"><Tile icon="home" size="small"/><span className="min-w-0 flex-1"><span className="block text-xs font-medium text-muted">Mi hogar</span><span className="block truncate text-sm font-bold">{house}</span></span><Icon name="down" size={15}/></button>
        <p className={`${sectionLabel} mb-2 px-2.5`}>Principal</p>
        <nav aria-label="Navegación principal" className="grid gap-1">{nav.map(n=><button key={n.name} onClick={()=>navigate(n.name)} aria-current={tab===n.name?'page':undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold ${tab===n.name?'bg-mist text-leaf':'text-muted hover:bg-mist'}`}><Icon name={n.icon}/>{n.name}{tab===n.name&&<span className="ml-auto size-1.5 rounded-full bg-leaf"/>}</button>)}</nav>
        <div className="mt-auto border-t border-line pt-3"><button onClick={()=>open('homeSettings')} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-bold text-muted hover:bg-mist"><Icon name="settings"/>Configuración</button></div>
      </aside>
      <header className="border-b border-line bg-panel"><div className="mx-auto flex h-[68px] max-w-[1400px] items-center justify-between gap-3 px-5 sm:px-8 xl:px-10"><div className="md:hidden"><Logo/></div><div className="hidden items-center gap-2 text-sm md:flex"><span className="text-muted">Mi hogar</span><Icon name="chevron" size={14}/><span className="font-bold">{tab}</span></div><button aria-label="Configuración de la cuenta" onClick={()=>open('account')} className="flex min-h-11 items-center gap-2 rounded-xl px-1.5 hover:bg-mist"><span className="grid size-8 place-items-center rounded-full bg-[#f6e5d7] text-sm font-bold text-[#805238]">{person.slice(0,1).toUpperCase()}</span><span className="hidden text-sm font-bold sm:inline">{person}</span><Icon name="down" size={14}/></button></div></header>
      <main className="mx-auto max-w-[1400px] px-5 pb-28 pt-7 sm:px-8 md:pb-10 xl:px-10 xl:pt-8">
        {tab==='Inicio'&&<>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
            <div><div className="mb-1 flex items-center gap-2"><span className="size-1.5 rounded-full bg-leaf"/><span className={sectionLabel}>Tu hogar, organizado</span></div><h1 className="font-heading text-[34px] font-extrabold leading-tight tracking-[-.055em] sm:text-[43px]">¡Hola, {person}!</h1><p className="mt-1.5 text-sm text-muted sm:text-base">Esto es lo que está pasando en tu hogar.</p></div>
            <span className="flex items-center gap-2 rounded-[10px] border border-line bg-panel px-3 py-2 text-sm capitalize text-muted"><Icon name="calendar" size={17}/>{dateFormat.format(new Date())}</span>
          </div>
          <section className="relative isolate flex min-h-[220px] flex-col overflow-hidden rounded-[23px] bg-[#284b39] text-white sm:flex-row sm:items-center">
            <div className="relative z-10 p-6 sm:w-[58%] sm:p-8 xl:pl-9"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#3a604a] px-2.5 py-1 text-xs font-bold text-[#eff6ec]"><Icon name="home" size={13}/> Mi hogar</span><h2 className="mt-2 font-heading text-[32px] font-extrabold leading-tight tracking-[-.045em] xl:text-[38px]">{house}</h2><p className="mt-2 max-w-[340px] text-sm leading-6 text-[#e1ece1] sm:text-[15px]">Un espacio compartido para organizar las compras y los productos de casa.</p><button onClick={()=>open('homeSettings')} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg pr-2 text-sm font-bold text-[#edf5eb] hover:underline"><Icon name="users" size={17}/>{members.length} {members.length===1?'integrante':'integrantes'}<Icon name="chevron" size={15}/></button></div>
            <div className="-mt-5 h-[158px] w-full sm:absolute sm:inset-y-0 sm:right-0 sm:mt-0 sm:h-full sm:w-[47%]"><PantryArt/></div>
          </section>
          <section className="mt-6" aria-labelledby="quick-title"><h2 id="quick-title" className="mb-3 font-heading text-xl font-extrabold tracking-[-.025em]">Accesos rápidos</h2><div className="grid gap-3 sm:grid-cols-2">
            {([{name:'Catálogo',icon:'box',tone:'green',description:'Organiza los productos de casa.'},{name:'Listas',icon:'list',tone:'peach',description:'Planea lo que necesitas comprar.'}] as const).map(q=><button key={q.name} onClick={()=>navigate(q.name)} className={`${card} flex min-h-[91px] items-center gap-3.5 p-4 text-left hover:bg-mist`}><Tile icon={q.icon} tone={q.tone}/><span className="min-w-0 flex-1"><span className="block font-heading text-base font-extrabold">{q.name==='Listas'?'Listas de compras':q.name}</span><span className="mt-0.5 block text-sm text-muted">{q.description}</span></span><span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-muted"><Icon name="arrow" size={16}/></span></button>)}
          </div></section>
          <div className="mt-6 grid items-start gap-4 lg:grid-cols-[1.15fr_1fr]">
            <section className={`${card} min-w-0 p-4 sm:p-5`}><div className="mb-2 flex flex-wrap items-center justify-between gap-x-2"><h2 className="font-heading text-lg font-extrabold tracking-[-.025em]">Listas de compras</h2><button className={plain} onClick={()=>navigate('Listas')}>Ver todas<Icon name="arrow" size={15}/></button></div>{liveLists.length?<div className="divide-y divide-line">{liveLists.slice(0,2).map(l=><ListRow key={l.id} list={l} onClick={()=>showList(l.id)}/>)}</div>:<Empty icon="list" title="Tu primera lista" description="Reúne en un solo lugar lo que necesitas comprar."/>}<button onClick={()=>open('newList')} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line text-sm font-bold text-leaf hover:bg-mist"><Icon name="plus" size={17}/> Nueva lista</button></section>
            <section className={`${card} min-w-0 p-4 sm:p-5`}><div className="mb-2 flex items-center justify-between gap-2"><h2 className="font-heading text-lg font-extrabold tracking-[-.025em]">Actividad reciente</h2><button className={`${plain} min-w-11`} onClick={()=>open('activity')} aria-label="Ver toda la actividad"><Icon name="clock" size={18}/></button></div>{activity.length?<div className="divide-y divide-line">{activity.slice(0,3).map(activityRow)}</div>:<Empty icon="clock" title="Aún no hay actividad" description="Aquí aparecerán los cambios que hagan en casa."/>}</section>
          </div>
          {!liveProducts.length&&<div className={`${card} mt-5`}><Empty icon="box" title="Empieza por el catálogo" description="Agrega los productos que más usan en casa." action={button('Agregar producto',()=>open('product'),'plus')}/></div>}
        </>}
        {tab==='Catálogo'&&<>
          {pageTitle('Catálogo','Encuentra y organiza los productos que usan en casa.',button('Agregar producto',()=>open('product'),'plus'))}
          <div className="mb-5 flex flex-wrap gap-3"><label className="relative min-w-0 flex-1 basis-64"><span className="sr-only">Buscar productos</span><span className="absolute left-3 top-3 text-muted"><Icon name="search" size={19}/></span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar productos…" className={`${fieldBase} border-line pl-10`}/></label><label className="min-w-0 max-w-full"><span className="sr-only">Filtrar por categoría</span><select className={`${fieldBase} border-line`} value={category} onChange={e=>setCategory(e.target.value)}><option value="">Todas las categorías</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
          {matching.length?<div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{matching.map(p=><button key={p.id} onClick={()=>open('details',p.id)} className={`${card} flex min-h-[90px] items-center gap-3 p-4 text-left hover:bg-mist`}><Tile icon="box" tone={p.category==='Limpieza'?'cream':p.category==='Frutas y verduras'?'peach':'green'}/><span className="min-w-0 flex-1"><span className="block break-words font-bold">{p.name}</span><span className="mt-1 block text-sm text-muted">{p.category} · {p.unit}</span></span><Icon name="chevron" size={17}/></button>)}</div>:<div className={card}><Empty icon={liveProducts.length?'search':'box'} title={liveProducts.length?'No encontramos productos':'Todavía no hay productos'} description={liveProducts.length?'Prueba con otro nombre o cambia la categoría.':'Agrega tus productos habituales para encontrarlos fácilmente al hacer una lista.'} action={liveProducts.length?button('Limpiar filtros',()=>{setCategory('');setQuery('')},undefined,secondary):button('Agregar producto',()=>open('product'),'plus')}/></div>}
        </>}
        {tab==='Listas' && !currentList && <>
          {pageTitle('Listas de compras','Prepara tus compras y marca lo que ya está en el carrito.',button('Nueva lista',()=>open('newList'),'plus'))}
          <div className="mb-5 flex flex-wrap gap-2" aria-label="Filtrar listas">{[['','Todas'],['ready','Pendientes'],['shopping','En curso'],['done','Completadas']].map(([value,label])=><button key={label} aria-pressed={listFilter===value} className={`${secondary} ${listFilter===value?'!bg-mist !text-leaf':''}`} onClick={()=>setListFilter(value)}>{label}</button>)}</div>
          <div className={`${card} divide-y divide-line p-3`}>{liveLists.filter(l=>!listFilter||l.status===listFilter).length?liveLists.filter(l=>!listFilter||l.status===listFilter).map(l=><ListRow key={l.id} list={l} onClick={()=>showList(l.id)}/>):<Empty icon="list" title={listFilter?'No hay listas con este estado':'Todavía no hay listas'} description={listFilter?'Cambia el filtro para ver otras listas.':'Crea una lista para organizar tu próxima compra.'} action={listFilter?button('Ver todas',()=>setListFilter(''),undefined,secondary):button('Nueva lista',()=>open('newList'),'plus')}/>}</div>
        </>}
        {tab==='Listas' && currentList && <>
          <button className={`${plain} mb-2`} onClick={()=>navigate('Listas')}><Icon name="back" size={17}/> Volver a las listas</button>
          {pageTitle(currentList.name,`${statusText[currentList.status]} · ${done(currentList)} de ${currentList.entries.length} productos comprados`,currentList.status!=='done'&&button('Agregar producto',()=>open('addEntry',currentList.id),'plus'))}
          {!!currentList.entries.length&&<progress aria-label="Progreso de compra" className="mb-4 h-2 w-full accent-[#47825d]" value={done(currentList)} max={currentList.entries.length}/>}
          <div className={`${card} divide-y divide-line px-4`}>{currentList.entries.length?currentList.entries.map(e=>{const p=products.find(r=>r.id===e.pid);return <div key={e.pid} className="flex min-h-[62px] items-center gap-2 py-1"><label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3"><span className="grid size-11 shrink-0 place-items-center"><input type="checkbox" checked={!!e.checked} disabled={currentList.status==='done'} onChange={()=>updateList(currentList.id,l=>({...l,status:'shopping',entries:l.entries.map(x=>x.pid===e.pid?{...x,checked:!x.checked}:x)}))} className="size-5 accent-[#315842]"/></span><span className={`break-words text-sm font-bold ${e.checked?'text-muted line-through':''}`}>{p?.name??'Producto'}</span></label>{currentList.status==='done'?<span className="px-2 text-sm text-muted">{e.quantity} · {p?.unit}</span>:<button className={secondary} onClick={()=>{open('quantity',currentList.id,e.pid);setQuantity(String(e.quantity))}} aria-label={`Cambiar cantidad de ${p?.name??'producto'}`}>{e.quantity} · {p?.unit}</button>}</div>}):<Empty icon="bag" title="Tu lista está vacía" description="Agrega productos del catálogo para empezar."/>}</div>
          <div className="mt-4 flex flex-wrap gap-2">{currentList.status==='ready'&&!!currentList.entries.length&&button('Empezar compra',()=>{updateList(currentList.id,l=>({...l,status:'shopping'}));notify('Compra iniciada.')},'cart')}{currentList.status==='shopping'&&<><button className={primary} disabled={!currentList.entries.length||done(currentList)!==currentList.entries.length} onClick={()=>{updateList(currentList.id,l=>({...l,status:'done'}));log('check',`Se completó ${currentList.name}`,'Listas');notify('¡Lista completada!')}}><Icon name="check"/> Completar compra</button>{button('Pausar compra',()=>{updateList(currentList.id,l=>({...l,status:'ready'}));notify('Compra pausada.')},undefined,secondary)}</>}{button('Archivar lista',()=>open('archiveList',currentList.id),'archive',secondary)}</div>
          {currentList.status==='shopping'&&done(currentList)!==currentList.entries.length&&<p className="mt-3 text-sm text-muted">Marca todos los productos como comprados para completar la lista.</p>}
        </>}
      </main>
      <nav aria-label="Navegación móvil" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-3 border-t border-line bg-panel px-2 pb-[env(safe-area-inset-bottom)] md:hidden">{nav.map(n=><button key={n.name} aria-current={tab===n.name?'page':undefined} onClick={()=>navigate(n.name)} className={`my-1.5 flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl text-sm font-bold ${tab===n.name?'bg-mist text-leaf':'text-muted'}`}><Icon name={n.icon}/>{n.name}</button>)}</nav>
    </div>:<div className="mx-auto max-w-[1120px] px-5 pb-12 sm:px-8"><header className="flex min-h-20 items-center justify-between"><Logo/>{auth==='active'&&button('Mi cuenta',()=>open('account'),'settings',secondary)}</header><main className="mt-4 grid overflow-hidden rounded-[26px] border border-line bg-panel lg:mt-10 lg:grid-cols-2">
      <div className="bg-[#284b39] p-6 text-white sm:p-9"><p className="text-sm font-bold text-[#e1ece1]">Tu hogar, organizado</p><h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">Un lugar para organizar la vida en casa.</h1><div className="mx-auto mt-2 h-40 sm:h-56"><PantryArt/></div></div>
      <div className="p-6 sm:p-9 lg:p-12">
        {auth==='active'?<><h2 className="font-heading text-2xl font-extrabold">¡Hola, {person}!</h2><p className="mb-5 mt-2 text-sm leading-6 text-muted">Crea un espacio para tu familia o únete a uno con un código de invitación. También puedes hacerlo más adelante.</p><div className="grid gap-3">{button('Crear un hogar',()=>open('create'),'home')}{button('Unirme a un hogar',()=>open('join'),'key',secondary)}</div></>:auth==='welcome'?<><h2 className="font-heading text-2xl font-extrabold">Te damos la bienvenida</h2><p className="mb-5 mt-2 text-sm leading-6 text-muted">Organiza tus productos y prepara las compras con quienes viven contigo.</p><div className="grid gap-3">{button('Iniciar sesión',()=>{setAuth('signin');setFormError('')})}{button('Crear cuenta',()=>{setAuth('signup');setFormError('')},undefined,secondary)}{button('Explorar el hogar de ejemplo',enterDemo,undefined,plain)}</div></>:<>
          <h2 className="font-heading text-2xl font-extrabold">{{signin:'Iniciar sesión',signup:'Crear cuenta',recovery:'Recuperar contraseña'}[auth]}</h2><p className="mb-5 mt-2 text-sm leading-6 text-muted">Esta es una demostración. Usa datos ficticios.</p>
          <form className="grid gap-4" aria-busy={busy} onSubmit={submit(d=>{if(busy)return;const name=val(d,'name');const email=val(d,'email');setBusy(true);setFormError('');authTimer.current=setTimeout(()=>{setBusy(false);if(auth==='recovery'){notify('Solicitud simulada. No se envió ningún correo.');setAuth('signin');return}if(email.toLowerCase()==='error@ejemplo.com'){setFormError('No pudimos iniciar sesión con esos datos. Revisa el correo e inténtalo de nuevo.');return}setPerson(name||'Mariana');setHouse('');setAuth('active');setModal(null)},550)})}>
            {auth==='signup'&&<Field label="Tu nombre" name="name" placeholder="Ej. Mariana" required/>}<Field label="Correo electrónico" name="email" type="email" placeholder="nombre@ejemplo.com" required/>{auth!=='recovery'&&<Field label="Contraseña" name="password" type="password" placeholder="Escribe tu contraseña" required/>}{formError&&<p role="alert" className="rounded-xl border border-danger p-3 text-sm text-danger">{formError}</p>}<button className={primary} disabled={busy}>{busy?'Un momento…':auth==='recovery'?'Simular solicitud':auth==='signup'?'Crear cuenta':'Entrar'}</button>
          </form><div className="mt-2 flex flex-wrap gap-2">{auth==='signin'&&button('Olvidé mi contraseña',()=>{setAuth('recovery');setFormError('')},undefined,plain)}{button('Volver',()=>{clearTimeout(authTimer.current);setBusy(false);setFormError('');setAuth(auth==='recovery'?'signin':'welcome')},'back',plain)}</div>
        </>}
      </div>
    </main></div>}
    {modal&&<Dialog key={modal.kind} title={modalTitles[modal.kind]??'HomeStock'} close={close}>
      {formError&&<p role="alert" className="mb-3 rounded-xl border border-danger p-3 text-sm text-danger">{formError}</p>}
      {productForm&&<form className="grid gap-4" onSubmit={submit(d=>{const name=val(d,'name'),unit=val(d,'unit');if(!name||!unit){setFormError('Escribe un nombre y una unidad de compra.');return}if(liveProducts.some(p=>p.id!==selected?.id&&p.name.toLowerCase()===name.toLowerCase())){setFormError('Ya hay un producto con ese nombre.');return}const item={id:selected?.id??id(),name,category:val(d,'category'),unit,note:val(d,'note')};setProducts(ps=>selected?ps.map(p=>p.id===selected.id?item:p):[...ps,item]);log('box',`Se ${selected?'editó':'agregó'} ${name}`,'Catálogo');notify(selected?'Cambios guardados.':'Producto agregado.');setModal(null)})}>
        <Field label="Nombre del producto" name="name" defaultValue={selected?.name} placeholder="Ej. Arroz integral" required/>
        <label className="grid gap-1.5 text-sm font-bold">Categoría<select name="category" defaultValue={selected?.category??''} required className={`${fieldBase} border-line`}><option value="" disabled>Elige una categoría</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
        <Field label="Unidad de compra" name="unit" defaultValue={selected?.unit} placeholder="Ej. bolsa, litro o pieza" required/>
        <label className="grid gap-1.5 text-sm font-bold">Notas (opcional)<textarea name="note" defaultValue={selected?.note} placeholder="Ej. Preferimos la presentación pequeña" className={`${fieldBase} border-line py-2.5`}/></label>{formFooter('Guardar producto')}
      </form>}
      {modal.kind==='details'&&selected&&<><div className="mb-5 flex items-center gap-3"><Tile icon="box"/><div><h3 className="font-heading text-lg font-extrabold">{selected.name}</h3><p className="text-sm text-muted">{selected.category} · {selected.unit}</p></div></div>{selected.note&&<p className="mb-5 break-words text-sm">{selected.note}</p>}<div className="flex flex-wrap gap-2">{button('Editar producto',()=>open('edit',selected.id,undefined,'details'),'edit')}{button('Archivar producto',()=>open('archiveProduct',selected.id,undefined,'details'),'archive',secondary)}</div></>}
      {modal.kind==='archiveProduct'&&selected&&<><p className="mb-5 text-sm leading-6 text-muted">«{selected.name}» dejará de aparecer en el catálogo activo. Las listas que ya lo contienen conservarán el producto.</p><div className="flex flex-wrap justify-end gap-2">{button('Cancelar',close,undefined,secondary)}{button('Archivar producto',()=>{setProducts(ps=>ps.map(p=>p.id===selected.id?{...p,archived:true}:p));log('archive',`Se archivó ${selected.name}`,'Catálogo');setModal(null);notify('Producto archivado.')},'archive')}</div></>}
      {modal.kind==='newList'&&<form className="grid gap-4" onSubmit={submit(d=>{const name=val(d,'name');if(!name){setFormError('Escribe un nombre para tu lista.');return}const key=id();setLists(ls=>[{id:key,name,status:'ready',entries:[]},...ls]);setModal(null);showList(key);log('list',`Se creó ${name}`,'Listas');notify('Lista creada.')})}><Field label="Nombre de la lista" name="name" placeholder="Ej. Supermercado del sábado" required/>{formFooter('Crear lista')}</form>}
      {(modal.kind==='addEntry'||modal.kind==='quantity')&&selectedList&&(modal.kind==='quantity'||liveProducts.some(p=>!selectedList.entries.some(e=>e.pid===p.id))?<form className="grid gap-4" onSubmit={submit(d=>{if(quantityError||quantity==='')return;const pid=modal.pid??val(d,'product');if(!pid)return;updateList(selectedList.id,l=>({...l,entries:modal.pid?l.entries.map(x=>x.pid===pid?{...x,quantity:Number(quantity)}:x):[...l.entries,{pid,quantity:Number(quantity)}]}));setModal(null);notify(modal.pid?'Cantidad actualizada.':'Producto agregado a la lista.')})}>
        {!modal.pid&&<label className="grid gap-1.5 text-sm font-bold">Producto<select className={`${fieldBase} border-line`} name="product" required defaultValue=""><option value="" disabled>Elige un producto</option>{liveProducts.filter(p=>!selectedList.entries.some(e=>e.pid===p.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
        <Field label="Cantidad" name="quantity" value={quantity} onChange={setQuantity} inputMode="numeric" error={quantityError} required/>{formFooter('Guardar',!!quantityError||quantity==='')}
      </form>:<Empty icon="box" title="No hay productos disponibles" description="Agrega un producto al catálogo o ajusta la cantidad de uno que ya esté en esta lista." action={button('Ir al catálogo',()=>{setModal(null);navigate('Catálogo')},'arrow')}/>)}
      {modal.kind==='archiveList'&&selectedList&&<><p className="mb-5 text-sm leading-6 text-muted">{selectedList.status==='shopping'?'Esta lista está en uso. Completa o pausa la compra antes de archivarla.':`«${selectedList.name}» dejará de aparecer en tus listas activas.`}</p><div className="flex flex-wrap justify-end gap-2">{button(selectedList.status==='shopping'?'Entendido':'Cancelar',close,undefined,secondary)}{selectedList.status!=='shopping'&&button('Archivar lista',()=>{updateList(selectedList.id,l=>({...l,archived:true}));log('archive',`Se archivó ${selectedList.name}`,'Listas');setModal(null);navigate('Listas');notify('Lista archivada.')},'archive')}</div></>}
      {(modal.kind==='create'||modal.kind==='join')&&<form className="grid gap-4" onSubmit={submit(d=>{if(modal.kind==='create'){const name=val(d,'house');if(!name){setFormError('Escribe un nombre para tu hogar.');return}finishHouse(name,false)}else if(val(d,'code').toUpperCase()==='CASA24')finishHouse('Familia Rivera',true);else setFormError('El código no es válido o ya venció. Pide uno nuevo e inténtalo de nuevo.')})}><p className="text-sm leading-6 text-muted">{modal.kind==='create'?'Elige un nombre que todos puedan reconocer.':'Escribe el código que te compartió alguien del hogar. En esta demostración puedes usar CASA24.'}</p>{modal.kind==='create'?<Field name="house" label="Nombre del hogar" placeholder="Ej. Familia Rivera" required/>:<Field name="code" label="Código de invitación" placeholder="Ej. CASA24" required/>}{formFooter(modal.kind==='create'?'Crear hogar':'Unirme al hogar')}</form>}
      {modal.kind==='homeSettings'&&<div className="grid gap-4">
        <form className="grid gap-2" onSubmit={submit(d=>{const name=val(d,'house');if(!name){setFormError('Escribe un nombre para tu hogar.');return}setHouse(name);setFormError('');notify('Nombre del hogar actualizado.')})}><label className="grid gap-1.5 text-sm font-bold">Nombre del hogar<input name="house" defaultValue={house} required className={`${fieldBase} border-line`}/></label><button className={`${secondary} justify-self-start`}>Guardar nombre</button></form>
        <div className="rounded-xl bg-mist p-3"><h3 className="font-bold">Integrantes</h3><p className="mt-1 text-sm text-muted">{members.join(' · ')}</p><p className="mt-3 text-sm text-muted">Código de invitación de prueba: <strong className="text-ink">CASA24</strong></p></div>
        {button('Administrar categorías',()=>open('categories',undefined,undefined,'homeSettings'),'layers',secondary)}{button('Configuración de la cuenta',()=>open('account'),'settings',secondary)}
      </div>}
      {modal.kind==='categories'&&<><ul className="mb-4 divide-y divide-line">{categories.map(c=><li className="py-2 text-sm" key={c}>{c}</li>)}</ul><form className="grid gap-3" onSubmit={submit(d=>{const name=val(d,'category');if(!name||categories.some(c=>c.toLowerCase()===name.toLowerCase())){setFormError('Escribe un nombre nuevo para la categoría.');return}setCategories(cs=>[...cs,name]);setFormError('');(document.getElementById('category-form') as HTMLFormElement|null)?.reset();notify('Categoría agregada.')})} id="category-form"><Field name="category" label="Nueva categoría" placeholder="Ej. Cuidado personal" required/><button className={primary}>Agregar categoría</button></form></>}
      {modal.kind==='account'&&<div className="grid gap-3"><p className="text-sm text-muted">{person} · Cuenta de demostración</p><p className="text-sm text-muted">Los cambios son temporales y se pierden al recargar la página.</p><button className={secondary} role="switch" aria-checked={dark} onClick={()=>setDark(d=>!d)}><Icon name="moon"/> Tema oscuro <span className="ml-auto">{dark?'Activado':'Desactivado'}</span></button>{button('Sistema de diseño',()=>open('system',undefined,undefined,'account'),'layers',secondary)}{button('Cerrar sesión',()=>{setModal(null);setAuth('welcome');setHouse('');setFormError('')},'logout',secondary)}</div>}
      {modal.kind==='system'&&<div className="grid gap-4 text-sm"><p className="leading-6 text-muted">Verde hogar, neutros cálidos y acentos suaves. Manrope para títulos y DM Sans para lectura. Espaciado en múltiplos de 4, controles de 44 px y superficies con bordes suaves.</p><div className="grid grid-cols-3 gap-2">{[['Verde','#315842'],['Arena','#f8f8f3'],['Durazno','#f8ebe1']].map(([n,c])=><div className="text-center" key={n}><span className="mb-1 block h-9 rounded-xl border border-line" style={{background:c}}/>{n}</div>)}</div><div className="flex flex-wrap gap-2">{button('Principal',()=>notify('Cambios guardados.'),'check')}{button('Secundario',()=>setDemoError(v=>!v),undefined,secondary)}<button className={primary} disabled>Deshabilitado</button></div><Field label="Cantidad de ejemplo" name="demo" value={demoError?'1.5':'1'} onChange={n=>setDemoError(!/^\d+$/.test(n))} error={demoError?'Escribe un número entero mayor o igual a 0.':''}/><label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-[#315842]"/> Producto comprado</label><div role="status" aria-label="Ejemplo de carga" className="flex items-center gap-3 rounded-xl border border-line p-3"><div className="size-9 rounded-xl bg-mist motion-safe:animate-pulse"/><div className="h-3 w-1/2 rounded-full bg-mist motion-safe:animate-pulse"/></div><div className="rounded-xl border border-line"><Empty icon="bag" title="Una lista vacía" description="Agrega el primer producto para empezar."/></div></div>}
      {modal.kind==='activity'&&(activity.length?<div className="divide-y divide-line">{activity.map(activityRow)}</div>:<Empty icon="clock" title="Aún no hay actividad" description="Los cambios del hogar aparecerán aquí."/>)}
    </Dialog>}
    {toast&&<div role="status" className="fixed inset-x-4 bottom-20 z-30 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-[#284b39] px-4 py-2 text-sm font-bold text-white shadow-lg md:bottom-6"><Icon name="check" size={18}/>{toast}<button aria-label="Cerrar aviso" onClick={()=>setToast('')} className="grid size-11 place-items-center rounded-lg hover:bg-white/10"><Icon name="close" size={17}/></button></div>}
  </div>
}
