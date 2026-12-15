// Only the main WebView starts the clock, holds both profiles and writes SQLite.
// A tile receives a disposable view of the active game and sends intents back.
type RunMode = "dashboard"|"desktop"|"hybrid"|"silent"
const modes:Record<RunMode,string>={dashboard:"主介面",desktop:"桌面",hybrid:"並行",silent:"靜默"}
const tileId=we?.label.startsWith("tile-")?we.label.slice(5):""
const isHost=native&&!tileId
let currentFrame, generation=0
const profileNow=()=>_e.save[gs()]
const desktopState=()=>profileNow().desktop
const space=()=>desktopState().space
const hasMain=()=>["dashboard","hybrid"].includes(desktopState().mode)
const hasTiles=()=>["desktop","hybrid"].includes(desktopState().mode)
const tileList=()=>hasTiles()?space().enabled.filter(id=>allIds.includes(id)&&unlocked(id,profileNow().game)):[]
function createDesktop(slot){
 return {mode:"dashboard",space:{enabled:[...slot.boards.desk.visible,...(slot.boards.desk.extras??[])],tiles:{}}}
}
function changeDesktop(patch){
 modify({desktop:{...desktopState(),...patch}})
}
function changeSpace(patch){changeDesktop({space:{...space(),...patch}})}
function changeMode(mode:RunMode){
 if(mode in modes)changeDesktop({mode})
}
function toggleTile(id){
 const old=space().enabled
 changeSpace({enabled:old.includes(id)?old.filter(x=>x!==id):[...old,id]})
}
function tileSpec(id){
 const [w,h]=livingSizes[id]
 return {width:w*78-6,height:h*78-6,...space().tiles[id]}
}
const allowedActions={
 core:["tap","upgrade"],processor:["pause","upgrade"],storage:["upgrade"],companion:["pet"],
 research:["research"],capacitor:["release","charge"],signal:["claim"],clock:["timer","resetTimer","minutes"],
 mixer:["mix"],mirror:["mirror"],pulse:["boost"],amplifier:["amplify"],synth:["craft"]
}
function requestTile(body){
 return W("widget_input",{body:{...body,epoch:currentFrame?.epoch}})
}
function acceptInput(id,body){
 if(!tileList().includes(id)||!body)return
 if(body.kind==="ready"){scheduleSync();return}
 if(body.epoch!==generation)return
 if(body.kind==="open" && ["journal","control","tree","reconstruction","timer",...Object.keys(ds)].includes(body.panel)){
   present(body.panel);return
 }
 if(body.kind==="task"&&id==="task"){
    const tasks=profileNow().tools.tasks
    if(body.add&&typeof body.add==="string"&&tasks.length<100)saveTools({tasks:[...tasks,{text:body.add.slice(0,120),done:false}]})
    else if(tasks[body.index]?.text===body.text&&Number.isInteger(body.index)){
      saveTools({tasks:tasks.map((t,i)=>i===body.index?{...t,done:!t.done}:t)})
    }
 }
 if(id==="signal"&&body.kind==="events")preference({events:!!body.on})
 const a=body.action
 if(body.kind!=="action"||!allowedActions[id]?.includes(a?.type))return
 if(a.type==="research"&&(!Number.isInteger(a.id)||!techs[a.id]))return
 dispatch({type:a.type,key:id,id:a.id,value:a.value})
}
function present(panel=null){
 changeMode(hasTiles()?"hybrid":"dashboard")
 Ca({request:{panel}})
}
let busy=false,pending=false,lastScope="",lastSave=0, lastSample=0,sampling=false
// Coalesce rapid user edits. Only one native reconciliation runs at a time.
function scheduleSync(){
 if(pending||_e.quitting)return
 pending=true
 if(!busy)queueMicrotask(publish)
}
async function publish(){
 if(busy)return
 busy=true
 try{
 while(pending&&!_e.quitting){
 pending=false
 const {game,tools}=profileNow(),ids=tileList(),visible=hasMain()
 const scope=gs()+"|"+ids.join(",")
 if(scope!==lastScope){generation++;lastScope=scope}
 const items=ids.map(id=>{
 const spec=tileSpec(id)
 return {id,...spec,frame:{id,epoch:generation,n:look(game,id),game,sound:_e.save.sound,power:_e.save.power,
 tools:{tasks:id==="task"?tools.tasks:[],note:id==="note"?tools.note:""},sample:id==="monitor"?_e.metrics:sd}}
 })
 if(!ids.length&&visible===lastVisible&&!previousCount)continue
 await W("sync_windows",{items,visible})
 lastVisible=visible;previousCount=ids.length
 }
 }catch(e){
 pending=false
 if(!hasMain()||hasTiles())changeMode("dashboard")
 toast("桌面視窗同步失敗 · "+String(e))
 we.show()
 }finally{busy=false}
}
let lastVisible,previousCount=0
function pulse(){
 if(_e.quitting)return
 refreshGame()
 const now=Date.now()
 if(now-lastSave>=15000){lastSave=now;saveNow()}
 const wants=hasMain()||tileList().includes("monitor")
 if(!wants||_e.save.power==="gaming"){
  if(_e.metrics!==sd)Ca({metrics:sd})
 }else if(!sampling&&now-lastSample>=(_e.save.power==="eco"?15000:3000)){
  lastSample=now;sampling=true
  W("metrics").then(metrics=>Ca({metrics:metrics??sd})).catch(()=>Ca({metrics:sd})).finally(()=>{sampling=false})
 }
}
async function quitDesktop(){
 if(_e.quitting)return
 refreshGame()
 Ca({quitting:true})
 await jd().catch(()=>{})
 if(await saveNow()){await W("finish");return}
 Ca({quitting:false});changeMode("dashboard");we.show()
}
function receiveHost(event){
 if(_e.quitting)return
 switch(event.kind){
 case "pulse": pulse();break
 case "input":acceptInput(event.id,event.body);break
 case "dashboard":present();break
 case "close":
 if(event.label==="main")changeMode(hasMain()&&hasTiles()?"desktop":"silent")
 else if(tileList().includes(event.label.slice(5)))toggleTile(event.label.slice(5))
 }
}
function startHost(){
 for(const slot of [_e.save.main,_e.save.lab])slot.desktop??=createDesktop(slot)
 Ca({metrics:sd})
 lastSave=Date.now()
 window.__idleReceive=receiveHost
 bx(scheduleSync)
 scheduleSync()
}
function startTile(root){
 document.documentElement.classList.add("tileRoot")
 document.addEventListener("click",clicks)
 window.__idleReceive=frame=>{
 if(frame.id!==tileId)return
 currentFrame=frame
 configureAudio(frame.sound)
 Ca({lab:false,save:{sound:frame.sound,power:frame.power,main:{tools:frame.tools}}})
 root.render(<Tile frame={frame}/>)
 }
 requestTile({kind:"ready"})
}
function Tile({frame}){
 const {game,id,sound,power,sample,n}=frame
 return <div className={"app native tile "+power+(sound.reduced?" reduced":"")} data-appearance="living"
 data-motion={sound.lightMotion?"light":"full"} style={{"--tone":sound.hue,"--zoom":1}}>
 <article className={"ex ex-"+id} data-testid={id} data-mk={n} data-chassis={n} style={{"--stage":n}}>
 <div className="piece"><Face id={id} g={game} n={n} sample={sample} open={panel=>requestTile({kind:"open",panel})}/></div>
 </article>
 </div>
}
function NativeHost(){
 useApp()
 return hasMain()?<App/>:null
}
function DesktopPanel({g}){
 useApp()
 return <>
 <p>運作模式 · 按一下系統匣圖示可返回</p>
 <div className="seg">{Object.entries(modes).map(([key,name])=><button key={key} aria-pressed={desktopState().mode===key} onClick={()=>changeMode(key)}>{name}</button>)}</div>
 <p>獨立視窗 · 選擇桌面或並行模式顯示</p>
 {allIds.filter(id=>unlocked(id,g)).map(id=><div className="row" key={id}><Wd id={id}/><b className="spacer">{ni[id]}</b><Op name={ni[id]} on={space().enabled.includes(id)} click={()=>toggleTile(id)}/></div>)}
 <button className="wide soft" onClick={quitDesktop}>儲存並完全結束</button>
 </>
}
