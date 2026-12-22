// ACard Studio — Cardputer ADV visual block editor.
const C=(name,icon,color,blocks)=>({name,icon,color,blocks});
const categories=[
C("Display","▣","#4c9be8",[["show text","Hello, Cardputer!"],["clear screen",""],["set text colour","white"],["set background colour","black"],["draw pixel","x: 10, y: 10, colour: white"],["draw line","x1: 0, y1: 0, x2: 40, y2: 40"],["draw rectangle","x: 10, y: 10, width: 40, height: 20"],["fill rectangle","x: 10, y: 10, width: 40, height: 20"],["draw circle","x: 40, y: 40, radius: 10"],["fill circle","x: 40, y: 40, radius: 10"],["draw image from microSD","/images/picture.bmp"],["set screen brightness","80"]]),
C("Keyboard","⌨","#9867d5",[["wait for key press",""],["key is pressed?","Enter"],["read next key",""],["wait for key release",""],["read typed text",""],["clear keyboard buffer",""],["key combination pressed?","Ctrl + S"]]),
C("Speaker","♫","#c45bc8",[["play tone","440 Hz for 0.2 seconds"],["play melody note","C4 for 0.25 seconds"],["play audio file","/music/song.wav"],["set speaker volume","70%"],["change speaker volume by","10%"],["stop audio",""],["play beep",""]]),
C("Microphone","🎙","#d16ab0",[["read microphone level",""],["microphone detects sound?","level: 20"],["record audio to microSD","/recordings/recording.wav"],["stop audio recording",""]]),
C("Wi-Fi","⌁","#65b96c",[["connect to Wi-Fi","network name and password"],["disconnect Wi-Fi",""],["Wi-Fi connected?",""],["scan for Wi-Fi networks",""],["get Wi-Fi signal strength",""],["get device IP address",""]]),
C("Bluetooth LE","ᛒ","#5b9ed8",[["scan for BLE devices","5 seconds"],["connect to BLE device","device name"],["disconnect BLE device",""],["send BLE text","Hello!"],["read BLE message",""],["BLE device connected?",""]]),
C("Motion Sensors","⌖","#20a89a",[["read accelerometer X",""],["read accelerometer Y",""],["read accelerometer Z",""],["read gyroscope X",""],["read gyroscope Y",""],["read gyroscope Z",""],["device shaken?","sensitivity: 1.5"],["device tilted?","direction: left"]]),
C("Battery","▰","#e0a34a",[["read battery percentage",""],["device charging?",""],["read battery voltage",""]]),
C("microSD Files","▤","#d18b48",[["file exists?","/data/save.txt"],["read text file","/data/save.txt"],["write text to file","/data/save.txt : Hello"],["add text to file","/data/log.txt : New entry"],["delete file","/data/save.txt"],["list folder contents","/"],["create folder","/data"],["get microSD free space",""]]),
C("Infrared","◉","#e18b42",[["send IR command","protocol and code"],["send IR raw signal","signal data"]]),
C("Device & Time","⚙","#8a91a8",[["wait","1 seconds"],["read system time",""],["read system date",""],["read timer",""],["reset timer",""],["get device model",""],["restart Cardputer",""],["put Cardputer to sleep",""]]),
C("Events","⚑","#d6a64a",[["when program starts",""],["when Cardputer key is pressed","Enter"],["when key is released","Enter"],["when device is shaken",""],["when device is tilted","left"],["when Wi-Fi connects",""],["when BLE device connects",""],["send program message","message_name"],["when program message received","message_name"]]),
C("Control","⟳","#e18b42",[["wait","1 seconds"],["repeat","10 times"],["repeat forever",""],["if condition is true",""],["if condition, otherwise",""],["wait until condition",""],["repeat until condition","condition"],["stop this script",""],["stop all scripts",""],["run block group","group_name"]]),
C("Logic","◇","#65b96c",[["is equal to?","value A = value B"],["is greater than?","value A > value B"],["is less than?","value A < value B"],["both conditions true?","condition A AND condition B"],["either condition true?","condition A OR condition B"],["not condition","condition"],["is device ready?",""],["is connected?","Wi-Fi"]]),
C("Math","∑","#65b96c",[["add numbers","0 + 0"],["subtract numbers","0 - 0"],["multiply numbers","0 × 0"],["divide numbers","0 ÷ 1"],["remainder","10 mod 3"],["random number","1 to 10"],["round number","3.5"],["absolute value","-5"],["minimum of two numbers","3 and 8"],["maximum of two numbers","3 and 8"]]),
C("Text","T","#5b9ed8",[["join text","Hello + world"],["text contains","text and search word"],["get text length","Hello"],["get letter from text","letter 1 of Hello"],["convert number to text","123"],["convert text to number","123"],["show text","Hello!"],["ask for text input","What is your name?"]]),
C("Lists","☷","#d18b48",[["create list","items"],["add item to list","items : apple"],["get item from list","items, position 1"],["change list item","items, position 1 = apple"],["remove list item","items, position 1"],["clear list","items"],["list contains item?","items contains apple"],["get list length","items"],["show list","items"],["hide list","items"]]),
C("Variables","▥","#e0a34a",[["make variable","score = 0"],["set variable","score = 0"],["change variable by","score + 1"],["get variable value","score"],["show variable","score"],["hide variable","score"],["reset variable","score = 0"]]),
C("My Blocks","▧","#9867d5",[["create custom block","my_block"],["run custom block","my_block"],["custom block input","value"],["return to caller",""],["rename custom block","my_block"]])
];
const $=id=>document.getElementById(id);
let selected=categories[0],program=[],running=false,timerStart=Date.now();
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function makeBlock(category,entry){return {id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),category:category.name,label:entry[0],value:entry[1],color:category.color}}
function renderCategories(){$("categories").innerHTML=categories.map((c,i)=>'<button class="category '+(c===selected?'active':'')+'" data-i="'+i+'"><span class="cat-icon">'+c.icon+'</span>'+c.name+'</button>').join("");document.querySelectorAll(".category").forEach(b=>b.onclick=()=>{selected=categories[+b.dataset.i];renderCategories();renderPalette()})}
function addBlock(category,entry,index=program.length){program.splice(index,0,makeBlock(category,entry));renderWorkspace();$("status").textContent="Added "+entry[0]}
function renderPalette(){$("palette").innerHTML=selected.blocks.map((entry,i)=>'<div class="block-option" draggable="true" data-i="'+i+'" style="--block-color:'+selected.color+'"><span>'+esc(entry[0])+'</span><small>Drag into workspace · click to add</small></div>').join("");document.querySelectorAll(".block-option").forEach(el=>{const entry=selected.blocks[+el.dataset.i];el.onclick=()=>addBlock(selected,entry);el.ondragstart=e=>{e.dataTransfer.setData("text/plain",JSON.stringify({kind:"new",category:selected.name,index:+el.dataset.i}));e.dataTransfer.effectAllowed="copy"}})}
function renderWorkspace(){const area=$("workspace");area.innerHTML=program.length?"":'<div class="empty-state" id="emptyState"><div class="empty-icon">▧</div><b>Drag Cardputer blocks here</b><span>Choose a device category, then drag blocks into this workspace.</span></div>';program.forEach((b,i)=>{const el=document.createElement("div");el.className="code-block";el.draggable=true;el.dataset.index=i;el.style.setProperty("--block-color",b.color);el.innerHTML='<span class="drag-grip" title="Drag to move">⠿</span><span class="block-label">'+esc(b.label)+'</span><input aria-label="Block setting" value="'+esc(b.value)+'" placeholder="setting"><button title="Move up" aria-label="Move up">↑</button><button title="Move down" aria-label="Move down">↓</button><button title="Delete block" aria-label="Delete block">×</button>';el.querySelector("input").oninput=e=>b.value=e.target.value;const buttons=el.querySelectorAll("button");buttons[0].onclick=()=>{if(i>0){[program[i-1],program[i]]=[program[i],program[i-1]];renderWorkspace()}};buttons[1].onclick=()=>{if(i<program.length-1){[program[i+1],program[i]]=[program[i],program[i+1]];renderWorkspace()}};buttons[2].onclick=()=>{program.splice(i,1);renderWorkspace()};el.ondragstart=e=>{e.dataTransfer.setData("text/plain",JSON.stringify({kind:"move",index:i}));e.dataTransfer.effectAllowed="move";el.classList.add("dragging")};el.ondragend=()=>el.classList.remove("dragging");el.ondragover=e=>{e.preventDefault();el.classList.add("drop-target")};el.ondragleave=()=>el.classList.remove("drop-target");el.ondrop=e=>{e.preventDefault();el.classList.remove("drop-target");handleDrop(e,i)};area.appendChild(el)});area.ondragover=e=>e.preventDefault();area.ondrop=e=>{if(e.target===area||e.target.id==="emptyState"){e.preventDefault();handleDrop(e,program.length)}};$("blockCount").textContent=program.length}
function handleDrop(e,target){let data;try{data=JSON.parse(e.dataTransfer.getData("text/plain"))}catch{return}if(data.kind==="new"){const cat=categories.find(c=>c.name===data.category);if(cat)addBlock(cat,cat.blocks[data.index],target)}else if(data.kind==="move"){const from=data.index;if(from===target||from<0||from>=program.length)return;const [item]=program.splice(from,1);program.splice(Math.max(0,from<target?target-1:target),0,item);renderWorkspace();$("status").textContent="Block moved"}}
function saveProject(){return {format:"airproj",version:3,name:$("projectName").value||"Untitled Cardputer program",target:"m5stack-cardputer-adv",blocks:program,createdWith:"ACard Studio"}}
$("buildBtn").onclick=async()=>{
  if(!program.length){$("status").textContent="Add at least one block before building";return}
  const button=$("buildBtn");
  const p={format:"acard-studio-program",version:1,name:$("projectName").value||"Cardputer program",target:"m5stack-cardputer-adv",blocks:program.map(({category,label,value})=>({category,label,value}))};
  const requestId=crypto.randomUUID?crypto.randomUUID():String(Date.now())+"-"+Math.random().toString(16).slice(2);
  button.disabled=true;button.textContent="Building…";$("status").textContent="Sending your program to the build service…";
  try{
    const startResponse=await fetch("/api/build",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId,program:p})});
    const started=await startResponse.json();
    if(!startResponse.ok)throw new Error(started.error||"Could not start the firmware build");
    $("status").textContent="Building your Cardputer firmware…";
    const deadline=Date.now()+15*60*1000;
    while(Date.now()<deadline){
      await new Promise(resolve=>setTimeout(resolve,4000));
      const check=await fetch("/api/build?id="+encodeURIComponent(requestId));
      const state=await check.json();
      if(!check.ok)throw new Error(state.error||"Could not check build status");
      if(state.status==="completed"&&state.conclusion==="success"){
        $("status").textContent="Build finished — downloading your .bin…";
        const response=await fetch("/api/build?id="+encodeURIComponent(requestId)+"&download=1");
        if(!response.ok)throw new Error("Build finished, but the .bin download failed");
        const blob=await response.blob();
        const url=URL.createObjectURL(blob),a=document.createElement("a");
        a.href=url;a.download="acard-cardputer-adv.bin";document.body.appendChild(a);a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),30000);
        $("status").textContent="Your .bin download has started!";
        return;
      }
      if(state.status==="completed")throw new Error(state.message||"Firmware build failed. Check that every block is supported.");
      $("status").textContent=state.status==="queued"?"Build queued — waiting for a builder…":"Building your Cardputer firmware…";
    }
    throw new Error("The build is taking longer than expected. Try again in a moment.");
  }catch(error){$("status").textContent=error.message||"Build failed"}
  finally{button.disabled=false;button.textContent="Build .bin"}
};
$("importBtn").onclick=()=>$("fileInput").click();$("fileInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(!Array.isArray(p.blocks))throw Error("No blocks");program=p.blocks.map(b=>({id:b.id||String(Math.random()),category:b.category||"Imported",label:b.label||b.text||"Cardputer block",value:b.value??"",color:b.color||"#68758b"}));$("projectName").value=p.name||"Imported Cardputer program";renderWorkspace();$("status").textContent="Project imported"}catch{$("status").textContent="Could not read this project file"}e.target.value=""};
$("newProject").onclick=()=>{if(!confirm("Start a new Cardputer program? Current work will be cleared."))return;program=[];$("projectName").value="My Cardputer program";$("screenOutput").textContent="";renderWorkspace();$("status").textContent="New project ready"};
$("clearBtn").onclick=()=>{program=[];renderWorkspace();$("status").textContent="Workspace cleared"};
function previewBlock(b){const t=b.label.toLowerCase(),v=b.value;if(t==="show text")$("screenOutput").textContent=v;else if(t==="clear screen")$("screenOutput").textContent="";else if(t==="play tone"||t==="play beep")$("screenOutput").textContent="♪ "+(v||"440 Hz");else if(t==="read battery percentage")$("screenOutput").textContent="Battery: preview only";else if(t==="read system time")$("screenOutput").textContent=new Date().toLocaleTimeString();else if(t==="read system date")$("screenOutput").textContent=new Date().toLocaleDateString();else if(t==="read timer")$("screenOutput").textContent=((Date.now()-timerStart)/1000).toFixed(1)+" s";else if(t==="reset timer")timerStart=Date.now();else if(t==="get device model")$("screenOutput").textContent="M5Stack Cardputer ADV";else if(t==="wait")return Math.max(0,Math.min(5000,parseFloat(v)||1))*1000;else if(/microphone|wi-fi|ble|accelerometer|gyroscope|microsd|infrared/.test(t))$("screenOutput").textContent="Hardware action: "+b.label+" (requires Cardputer runtime)";return 0}
$("runBtn").onclick=async()=>{if(running)return;running=true;$("status").textContent="Running screen preview";for(const b of program){if(!running)break;const delay=previewBlock(b);if(delay)await new Promise(r=>setTimeout(r,delay));else await new Promise(r=>setTimeout(r,120))}running=false;$("status").textContent="Preview finished · hardware needs Cardputer runtime"};
$("stopBtn").onclick=()=>{running=false;$("status").textContent="Stopped"};
$("resetPreview").onclick=()=>{$("screenOutput").textContent="";timerStart=Date.now();$("status").textContent="Screen preview reset"};
let pointer={x:120,y:67};function movePointer(dx,dy){pointer.x=Math.max(0,Math.min(239,pointer.x+dx));pointer.y=Math.max(0,Math.min(134,pointer.y+dy));$("stagePointer").style.left=pointer.x/240*100+"%";$("stagePointer").style.top=pointer.y/135*100+"%"}
document.addEventListener("keydown",e=>{if(["INPUT","TEXTAREA"].includes(document.activeElement.tagName))return;const n=e.shiftKey?12:4,m={ArrowUp:[0,-n],ArrowDown:[0,n],ArrowLeft:[-n,0],ArrowRight:[n,0]};if(m[e.key]){movePointer(...m[e.key]);e.preventDefault()}});
renderCategories();renderPalette();renderWorkspace();