(()=>{var STORAGE_KEY="burraco_reale_state_v1",SUSPENDED_SK_KEY="burraco_reale_suspended_segnapunti_v1",SUSPENDED_CARD_KEY="burraco_reale_suspended_tavolo_v1",memoryFallback=new Map,persistentStorageWorks=!1;function probeLocalStorage(){try{if(typeof window>"u"||!window.localStorage)return!1;let probeKey="__burraco_probe__";return window.localStorage.setItem(probeKey,"1"),window.localStorage.removeItem(probeKey),!0}catch{return!1}}persistentStorageWorks=probeLocalStorage();function isPersistentStorageAvailable(){return persistentStorageWorks}function rawGet(key){if(persistentStorageWorks)try{return window.localStorage.getItem(key)}catch{persistentStorageWorks=!1}return memoryFallback.get(key)??null}function rawSet(key,value){if(memoryFallback.set(key,value),persistentStorageWorks)try{window.localStorage.setItem(key,value)}catch{persistentStorageWorks=!1}}function createDefaultAppState(){return{version:1,settings:{theme:"smeraldo",rulesVariant:"classic",soundEnabled:!0,showHints:!1,tableViewMode:"tappeto",playerName:"Tu",recentNames:["Marco","Giulia","Alessandro","Elena","Noi","Loro"]},activeTab:"segnapunti",activeScorekeeper:null,activeCardMatch:null,suspendedScorekeeper:[],suspendedCardMatches:[],archive:[],stats:{cardMatchesPlayed:0,cardMatchesWon:0,cardHandsPlayed:0,cardBurrachiPuliti:0,cardBurrachiSemipuliti:0,cardBurrachiSporchi:0,cardBestHandScore:null,scorekeeperMatchesCompleted:0,scorekeeperHandsRecorded:0,scorekeeperBurrachiTotal:0,scorekeeperBestHandScore:null}}}function parseJsonArraySafe(raw){if(!raw)return null;try{let arr=JSON.parse(raw);return Array.isArray(arr)?arr:null}catch{return null}}function loadAppState(){let defaults=createDefaultAppState();try{let raw=rawGet(STORAGE_KEY),dedicatedSk=parseJsonArraySafe(rawGet(SUSPENDED_SK_KEY)),dedicatedCard=parseJsonArraySafe(rawGet(SUSPENDED_CARD_KEY));if(!raw)return{...defaults,suspendedScorekeeper:dedicatedSk||[],suspendedCardMatches:dedicatedCard||[]};let parsed=JSON.parse(raw);return!parsed||typeof parsed!="object"?defaults:{...defaults,...parsed,settings:{...defaults.settings,...parsed.settings||{}},stats:{...defaults.stats,...parsed.stats||{}},suspendedScorekeeper:dedicatedSk??(Array.isArray(parsed.suspendedScorekeeper)?parsed.suspendedScorekeeper:[]),suspendedCardMatches:dedicatedCard??(Array.isArray(parsed.suspendedCardMatches)?parsed.suspendedCardMatches:[]),archive:Array.isArray(parsed.archive)?parsed.archive:[]}}catch{return defaults}}function saveAppState(state2){try{let skSuspended=Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[],cardSuspended=Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[];rawSet(SUSPENDED_SK_KEY,JSON.stringify(skSuspended)),rawSet(SUSPENDED_CARD_KEY,JSON.stringify(cardSuspended)),rawSet(STORAGE_KEY,JSON.stringify(state2))}catch{}}function deepClone(obj){return JSON.parse(JSON.stringify(obj))}function suspendActiveScorekeeper(state2){if(!state2||!state2.activeScorekeeper)return null;let snapshot=deepClone(state2.activeScorekeeper);snapshot.suspendedAt=Date.now(),snapshot.expandedHandId=null;let list=Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[];return state2.suspendedScorekeeper=[snapshot,...list.filter(item=>item&&item.id!==snapshot.id)],state2.activeScorekeeper=null,snapshot}function resumeSuspendedScorekeeper(state2,suspendedId,{suspendCurrent=!0}={}){if(!state2||!suspendedId)return null;let list=Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[],target=list.find(item=>item&&item.id===suspendedId);if(!target)return null;let restored=deepClone(target);return state2.suspendedScorekeeper=list.filter(item=>item&&item.id!==suspendedId),state2.activeScorekeeper&&(suspendCurrent?suspendActiveScorekeeper(state2):state2.activeScorekeeper=null),state2.activeScorekeeper=restored,restored}function deleteSuspendedScorekeeper(state2,suspendedId){if(!state2||!suspendedId)return!1;let list=Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[],prevLen=list.length;return state2.suspendedScorekeeper=list.filter(item=>item&&item.id!==suspendedId),state2.suspendedScorekeeper.length!==prevLen}function suspendActiveCardMatch(state2){if(!state2||!state2.activeCardMatch||state2.activeCardMatch.turnPhase==="match_over")return null;let snapshot=deepClone(state2.activeCardMatch);snapshot.suspendedAt=Date.now();let list=Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[];return state2.suspendedCardMatches=[snapshot,...list.filter(item=>item&&item.id!==snapshot.id)],state2.activeCardMatch=null,snapshot}function resumeSuspendedCardMatch(state2,suspendedId,{suspendCurrent=!0}={}){if(!state2||!suspendedId)return null;let list=Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[],target=list.find(item=>item&&item.id===suspendedId);if(!target)return null;let restored=deepClone(target);return state2.suspendedCardMatches=list.filter(item=>item&&item.id!==suspendedId),state2.activeCardMatch&&state2.activeCardMatch.turnPhase!=="match_over"&&suspendCurrent?suspendActiveCardMatch(state2):state2.activeCardMatch=null,state2.activeCardMatch=restored,restored}function deleteSuspendedCardMatch(state2,suspendedId){if(!state2||!suspendedId)return!1;let list=Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[],prevLen=list.length;return state2.suspendedCardMatches=list.filter(item=>item&&item.id!==suspendedId),state2.suspendedCardMatches.length!==prevLen}function addRecentNames(state2,names=[]){let merged=[...Array.isArray(state2.settings.recentNames)?state2.settings.recentNames:[]],ignoredDefaults=new Set(["giocatore 1","giocatore 2","giocatore 3","giocatore 4","giocatore 5","giocatore 6","avversario 1","avversario 2","compagno","compagno 1","coppia 1","coppia 2","coppia 3","tu"]);for(let rawName of names){let clean=String(rawName||"").trim();if(!clean||clean.length<2||ignoredDefaults.has(clean.toLowerCase()))continue;let idx=merged.findIndex(n=>n.toLowerCase()===clean.toLowerCase());idx!==-1&&merged.splice(idx,1),merged.unshift(clean)}state2.settings.recentNames=merged.slice(0,12)}function removeRecentName(state2,nameToRemove){let clean=String(nameToRemove||"").trim().toLowerCase();if(!clean)return;let existing=Array.isArray(state2.settings.recentNames)?state2.settings.recentNames:[];state2.settings.recentNames=existing.filter(n=>n.toLowerCase()!==clean)}function exportAppBackupJson(state2){let payload={app:"Burraco Reale",exportedAt:new Date().toISOString(),version:1,data:{settings:state2.settings,activeScorekeeper:state2.activeScorekeeper,activeCardMatch:state2.activeCardMatch,suspendedScorekeeper:Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[],suspendedCardMatches:Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[],archive:state2.archive,stats:state2.stats}};return JSON.stringify(payload,null,2)}function parseImportedBackupJson(jsonText){let parsed=JSON.parse(jsonText);if(!parsed||typeof parsed!="object")throw new Error("Formato file non valido.");let source=parsed.data&&typeof parsed.data=="object"?parsed.data:parsed;if(!source.settings&&!source.archive&&!source.stats&&!source.activeScorekeeper&&!source.suspendedScorekeeper&&!source.suspendedCardMatches)throw new Error("Il file JSON non contiene dati di Burraco Reale.");let defaults=createDefaultAppState();return{...defaults,settings:{...defaults.settings,...source.settings||{}},activeScorekeeper:source.activeScorekeeper||null,activeCardMatch:source.activeCardMatch||null,suspendedScorekeeper:Array.isArray(source.suspendedScorekeeper)?source.suspendedScorekeeper:[],suspendedCardMatches:Array.isArray(source.suspendedCardMatches)?source.suspendedCardMatches:[],archive:Array.isArray(source.archive)?source.archive:[],stats:{...defaults.stats,...source.stats||{}}}}var audioCtx=null,soundEnabled=!0;function setSoundEnabled(enabled){soundEnabled=!!enabled}function getCtx(){if(!soundEnabled||typeof window>"u")return null;let Ctor=window.AudioContext||window.webkitAudioContext;if(!Ctor)return null;if(!audioCtx)try{audioCtx=new Ctor}catch{return null}return audioCtx.state==="suspended"&&audioCtx.resume().catch(()=>{}),audioCtx}function unlockAudioOnGesture(){soundEnabled&&getCtx()}function playUiTap(){let ctx=getCtx();if(!ctx)return;let now=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine",osc.frequency.setValueAtTime(520,now),osc.frequency.exponentialRampToValueAtTime(320,now+.032),gain.gain.setValueAtTime(.045,now),gain.gain.exponentialRampToValueAtTime(.001,now+.035),osc.connect(gain),gain.connect(ctx.destination),osc.start(now),osc.stop(now+.038)}function playCardTap(pitchScale=1){let ctx=getCtx();if(!ctx)return;let now=ctx.currentTime,duration=.055,bufferSize=Math.floor(ctx.sampleRate*duration),noiseBuffer=ctx.createBuffer(1,bufferSize,ctx.sampleRate),data=noiseBuffer.getChannelData(0);for(let i=0;i<bufferSize;i++)data[i]=(Math.random()*2-1)*Math.exp(-i/(bufferSize*.38));let noise=ctx.createBufferSource();noise.buffer=noiseBuffer;let filter=ctx.createBiquadFilter();filter.type="bandpass",filter.frequency.setValueAtTime(1350*pitchScale,now),filter.Q.setValueAtTime(1.4,now);let noiseGain=ctx.createGain();noiseGain.gain.setValueAtTime(.08,now),noiseGain.gain.exponentialRampToValueAtTime(.001,now+duration),noise.connect(filter),filter.connect(noiseGain),noiseGain.connect(ctx.destination),noise.start(now);let osc=ctx.createOscillator(),thudGain=ctx.createGain();osc.type="triangle",osc.frequency.setValueAtTime(175*pitchScale,now),osc.frequency.exponentialRampToValueAtTime(82,now+.045),thudGain.gain.setValueAtTime(.06,now),thudGain.gain.exponentialRampToValueAtTime(.001,now+.048),osc.connect(thudGain),thudGain.connect(ctx.destination),osc.start(now),osc.stop(now+.05)}function playDiscardPick(){getCtx()&&(playCardTap(.92),setTimeout(()=>playCardTap(1.06),55),setTimeout(()=>playCardTap(1.18),110))}function playPozzettoSound(){let ctx=getCtx();if(!ctx)return;[440,554.37,659.25,880].forEach((freq,idx)=>{let t=ctx.currentTime+idx*.065,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="triangle",osc.frequency.setValueAtTime(freq,t),gain.gain.setValueAtTime(.001,t),gain.gain.linearRampToValueAtTime(.085,t+.015),gain.gain.exponentialRampToValueAtTime(.001,t+.28),osc.connect(gain),gain.connect(ctx.destination),osc.start(t),osc.stop(t+.3)})}function playBurracoChord(burracoType="pulito"){let ctx=getCtx();if(!ctx)return;(burracoType==="pulito"?[523.25,659.25,783.99,987.77,1174.66]:[440,554.37,659.25,880]).forEach((freq,idx)=>{let t=ctx.currentTime+idx*.045,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine",osc.frequency.setValueAtTime(freq,t),gain.gain.setValueAtTime(.001,t),gain.gain.linearRampToValueAtTime(.09,t+.02),gain.gain.exponentialRampToValueAtTime(.001,t+.62),osc.connect(gain),gain.connect(ctx.destination),osc.start(t),osc.stop(t+.65)})}function playVictoryFanfare(){let ctx=getCtx();if(!ctx)return;let sequence=[{f:392,d:.12,t:0},{f:523.25,d:.12,t:.12},{f:659.25,d:.14,t:.24},{f:783.99,d:.18,t:.38},{f:1046.5,d:.75,t:.56}];for(let n of sequence){let start=ctx.currentTime+n.t,osc=ctx.createOscillator(),osc2=ctx.createOscillator(),gain=ctx.createGain();osc.type="triangle",osc2.type="sine",osc.frequency.setValueAtTime(n.f,start),osc2.frequency.setValueAtTime(n.f*.5,start),gain.gain.setValueAtTime(.001,start),gain.gain.linearRampToValueAtTime(.11,start+.02),gain.gain.exponentialRampToValueAtTime(.001,start+n.d),osc.connect(gain),osc2.connect(gain),gain.connect(ctx.destination),osc.start(start),osc2.start(start),osc.stop(start+n.d+.03),osc2.stop(start+n.d+.03)}}function playWarningTone(){let ctx=getCtx();ctx&&[220,185].forEach((freq,idx)=>{let t=ctx.currentTime+idx*.09,osc=ctx.createOscillator(),gain=ctx.createGain();osc.type="sine",osc.frequency.setValueAtTime(freq,t),gain.gain.setValueAtTime(.07,t),gain.gain.exponentialRampToValueAtTime(.001,t+.085),osc.connect(gain),gain.connect(ctx.destination),osc.start(t),osc.stop(t+.09)})}var SUITS=["S","H","C","D"],SUIT_INFO={S:{code:"S",name:"Picche",colorGroup:"black",order:0},H:{code:"H",name:"Cuori",colorGroup:"red",order:1},C:{code:"C",name:"Fiori",colorGroup:"black",order:2},D:{code:"D",name:"Quadri",colorGroup:"red",order:3},J:{code:"J",name:"Jolly",colorGroup:"gold",order:4}};function getRankLabel(rank,isJolly=!1){if(isJolly)return"Jolly";switch(rank){case 1:return"A";case 11:return"J";case 12:return"Q";case 13:return"K";default:return String(rank)}}function getCardFullName(card){return card?card.isJolly?"Jolly":`${{1:"Asso",2:"2 (Pinella)",11:"Fante",12:"Donna",13:"Re"}[card.rank]||String(card.rank)} di ${SUIT_INFO[card.suit]?.name||card.suit}`:""}function isMatta(card){return!!(card&&(card.isJolly||card.rank===2))}function getCardPoints(card){return card?card.isJolly?30:card.rank===2?20:card.rank===1?15:card.rank>=8&&card.rank<=13?10:card.rank>=3&&card.rank<=7?5:0:0}function sumCardsPoints(cards){if(!Array.isArray(cards))return 0;let total=0;for(let c of cards)total+=getCardPoints(c);return total}function createBurracoDeck(numStandardDecks=2){let decksCount=numStandardDecks===3?3:2,deck=[],seq=0;for(let deckIdx=0;deckIdx<decksCount;deckIdx++)for(let suit of SUITS)for(let rank=1;rank<=13;rank++)deck.push({id:`c_${deckIdx}_${suit}_${rank}_${seq++}`,deckIndex:deckIdx,suit,rank,isJolly:!1});let totalJollys=decksCount*2;for(let j=0;j<totalJollys;j++)deck.push({id:`j_${j}_${seq++}`,deckIndex:Math.floor(j/2),suit:"J",rank:0,isJolly:!0,jollyVariant:j%4});return deck}function shuffleCards(cards,rng=Math.random){let arr=[...cards];for(let i=arr.length-1;i>0;i--){let j=Math.floor(rng()*(i+1)),tmp=arr[i];arr[i]=arr[j],arr[j]=tmp}return arr}function sortHandBySuit(cards){return[...cards].sort((a,b)=>{if(a.isJolly&&b.isJolly)return a.id.localeCompare(b.id);if(a.isJolly)return 1;if(b.isJolly)return-1;let suitDiff=SUIT_INFO[a.suit].order-SUIT_INFO[b.suit].order;return suitDiff!==0?suitDiff:a.rank!==b.rank?a.rank-b.rank:a.id.localeCompare(b.id)})}function sortHandByRank(cards){let rankWeight=c=>c.isJolly?100:c.rank===2?90:c.rank===1?14:c.rank;return[...cards].sort((a,b)=>{let wDiff=rankWeight(a)-rankWeight(b);if(wDiff!==0)return wDiff;let suitDiff=SUIT_INFO[a.suit].order-SUIT_INFO[b.suit].order;return suitDiff!==0?suitDiff:a.id.localeCompare(b.id)})}var ICON_PATHS={scoreboard:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><line x1="12" y1="4" x2="12" y2="20"/><line x1="6.5" y1="9" x2="9.5" y2="9"/><line x1="14.5" y1="9" x2="17.5" y2="9"/><line x1="6.5" y1="13.5" x2="9.5" y2="13.5"/><line x1="14.5" y1="13.5" x2="17.5" y2="13.5"/>',cards:'<rect x="7" y="4" width="12" height="16" rx="2.2"/><path d="M7 7.5L4.4 8.4A2 2 0 0 0 3.2 11L5.8 18.8A2 2 0 0 0 7.7 20"/><path d="M13 9.5L14.8 12L13 14.5L11.2 12Z"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19.5V19H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H19.5"/><line x1="8.5" y1="7.5" x2="15.5" y2="7.5"/><line x1="8.5" y1="11.5" x2="13.5" y2="11.5"/>',settings:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',volumeOn:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>',volumeOff:'<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>',plus:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',minus:'<line x1="5" y1="12" x2="19" y2="12"/>',check:'<polyline points="20 6 9 17 4 12"/>',close:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',crown:'<path d="M3 18h18"/><path d="M4 15L3 7l5.5 4L12 5l3.5 6L21 7l-1 8H4z"/>',trophy:'<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/>',dealer:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><line x1="12" y1="3.5" x2="12" y2="7"/><line x1="12" y1="17" x2="12" y2="20.5"/><line x1="3.5" y1="12" x2="7" y2="12"/><line x1="17" y1="12" x2="20.5" y2="12"/>',hint:'<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.8 10.6c.7.6 1.2 1.4 1.3 2.4h5c.1-1 .6-1.8 1.3-2.4A6 6 0 0 0 12 3z"/>',undo:'<polyline points="9 14 4 9 9 4"/><path d="M20 20v-5a6 6 0 0 0-6-6H4"/>',refresh:'<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',calculator:'<rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="7" x2="16" y2="7"/><circle cx="8.5" cy="11.5" r="0.8"/><circle cx="12" cy="11.5" r="0.8"/><circle cx="15.5" cy="11.5" r="0.8"/><circle cx="8.5" cy="15.5" r="0.8"/><circle cx="12" cy="15.5" r="0.8"/><circle cx="15.5" cy="15.5" r="0.8"/>',download:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',tablet:'<rect x="4" y="2" width="16" height="20" rx="2.5"/><line x1="11" y1="18.5" x2="13" y2="18.5"/>',sort:'<line x1="4" y1="7" x2="14" y2="7"/><line x1="4" y1="12" x2="11" y2="12"/><line x1="4" y1="17" x2="8" y2="17"/><polyline points="15 14 18 17 21 14"/><line x1="18" y1="7" x2="18" y2="17"/>',arrowLeft:'<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',chevronDown:'<polyline points="6 9 12 15 18 9"/>',chevronUp:'<polyline points="18 15 12 9 6 15"/>',info:'<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',palette:'<circle cx="13.5" cy="6.5" r=".8"/><circle cx="17.5" cy="10.5" r=".8"/><circle cx="8.5" cy="7.5" r=".8"/><circle cx="6.5" cy="12.5" r=".8"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.68-.75 1.68-1.68 0-.43-.17-.83-.44-1.13-.27-.3-.43-.7-.43-1.13 0-.93.75-1.68 1.68-1.68H16.5c3.03 0 5.5-2.47 5.5-5.5C22 5.98 17.52 2 12 2z"/>',layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',eye:'<path d="M1.8 12S5.5 5 12 5s10.2 7 10.2 7-3.7 7-10.2 7S1.8 12 1.8 12z"/><circle cx="12" cy="12" r="3"/>',expand:'<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>',overview:'<rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/>',clock:'<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>',baize:'<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><line x1="12" y1="4.5" x2="12" y2="13"/><line x1="2.5" y1="13" x2="21.5" y2="13"/><line x1="6" y1="7" x2="6" y2="10.5"/><line x1="9" y1="7" x2="9" y2="10.5"/><line x1="15" y1="7" x2="15" y2="10.5"/><line x1="18" y1="7" x2="18" y2="10.5"/>',pause:'<rect x="6" y="4" width="4" height="16" rx="1.2"/><rect x="14" y="4" width="4" height="16" rx="1.2"/>',play:'<polygon points="6 4 20 12 6 20 6 4"/>'};function icon(name,size=20,extraClass=""){let body=ICON_PATHS[name]||ICON_PATHS.info;return`<svg class="ui-icon ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`}function suitSvg(suit,size=16,extraClass=""){switch(suit){case"S":return`<svg class="suit-svg suit-s ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#181a1f" d="M12 2.2C9.2 6.1 3.5 10.7 3.5 14.9c0 2.7 2.1 4.6 4.5 4.6 1.6 0 2.9-.8 3.4-1.8-.2 1.7-.9 3.1-2.6 4.1h6.4c-1.7-1-2.4-2.4-2.6-4.1.5 1 1.8 1.8 3.4 1.8 2.4 0 4.5-1.9 4.5-4.6 0-4.2-5.7-8.8-8.5-12.7z"/>
      </svg>`;case"C":return`<svg class="suit-svg suit-c ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#181a1f" d="M12 2.6a4.3 4.3 0 0 0-3.5 6.8 4.4 4.4 0 1 0 1.4 8.2c.6-.2 1.2-.6 1.6-1.2-.2 1.8-.9 3.3-2.6 4.4h6.2c-1.7-1.1-2.4-2.6-2.6-4.4.4.6 1 1 1.6 1.2a4.4 4.4 0 1 0 1.4-8.2A4.3 4.3 0 0 0 12 2.6z"/>
      </svg>`;case"H":return`<svg class="suit-svg suit-h ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#c92a2a" d="M12 21.2c-1.2-1.1-8.8-6.6-8.8-12.3 0-3.3 2.5-5.7 5.5-5.7 1.8 0 3.4.9 3.3 2.5-.1-1.6 1.5-2.5 3.3-2.5 3 0 5.5 2.4 5.5 5.7 0 5.7-7.6 11.2-8.8 12.3z"/>
      </svg>`;case"D":return`<svg class="suit-svg suit-d ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#d9480f" d="M12 2.2L20.4 12 12 21.8 3.6 12 12 2.2z"/>
      </svg>`;default:return`<svg class="suit-svg suit-j ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#c89229" d="M3.5 17.5L2.5 8.5l5.5 4L12 5.5l4 7 5.5-4-1 9h-17z"/>
        <rect x="4" y="19" width="16" height="2.2" rx="1" fill="#9e6d16"/>
        <circle cx="2.5" cy="7.2" r="1.5" fill="#c92a2a"/>
        <circle cx="12" cy="4.2" r="1.7" fill="#d9a441"/>
        <circle cx="21.5" cy="7.2" r="1.5" fill="#181a1f"/>
      </svg>`}}function getCardColorClass(card){return card?card.isJolly?"card-color-jolly":card.suit==="H"?"card-color-hearts":card.suit==="D"?"card-color-diamonds":"card-color-dark":""}function renderPlayingCard(card,opts={}){let{selected=!1,compact=!1,mini=!1,large=!1,columnCard=!1,staticCard=!1,role="natural",isNaturalPinella=!1,hinted=!1,justDrawn=!1,recentDrawn=!1,badgeLabel="",dataAttrs=""}=opts,isPinella=!card.isJolly&&card.rank===2,colorClass=getCardColorClass(card),rankText=card.isJolly?"J":getRankLabel(card.rank,!1),isTwoCharRank=rankText.length>=2,classes=["playing-card",colorClass,isTwoCharRank?"is-rank-10":"",selected?"is-selected":"",compact?"is-compact":"",mini?"is-mini":"",columnCard?"is-col-card":"",large?"is-large":"",card.isJolly?"is-jolly":"",isPinella?"is-pinella":"",role==="wild"?"is-wild-role":"",hinted?"is-hinted":"",justDrawn?"is-just-drawn":"",recentDrawn?"is-recent-drawn":""].filter(Boolean).join(" ");if(columnCard)return`<div class="${classes}" ${dataAttrs}>
      <div class="pc-col-head">
        <span class="pc-rank num">${rankText}</span>
        ${suitSvg(card.suit,12,"pc-col-suit-sm")}
      </div>
      <div class="pc-col-body">
        ${suitSvg(card.suit,16,"pc-col-suit-lg")}
      </div>
    </div>`;if(mini)return`<div class="${classes}" ${dataAttrs}>
      <div class="pc-corner-top">
        <span class="pc-rank num">${rankText}</span>
        ${suitSvg(card.suit,12,"pc-suit-top")}
      </div>
    </div>`;let tag=staticCard?"div":"button",btnAttrs=staticCard?'aria-hidden="true"':`type="button" aria-label="${card.isJolly?"Jolly":`${rankText} ${card.suit}`}"`,topChipText=badgeLabel||(justDrawn?"★ PESCATA":"");return`<${tag} ${btnAttrs} class="${classes}" ${dataAttrs}>
    ${topChipText?`<span class="pc-new-pill">${topChipText}</span>`:""}
    ${recentDrawn?'<span class="pc-recent-dot" aria-hidden="true"></span>':""}
    <div class="pc-corner-top">
      <span class="pc-rank num">${rankText}</span>
      ${suitSvg(card.suit,15,"pc-suit-top")}
    </div>
    <div class="pc-center">
      ${card.isJolly?`<div class="pc-jolly-emblem">${suitSvg("J",28,"pc-suit-center")}<span class="pc-jolly-tag">JOLLY</span></div>`:suitSvg(card.suit,27,"pc-suit-center")}
    </div>

    ${compact?"":`<div class="pc-corner-bottom" aria-hidden="true">
            <span class="pc-rank num">${rankText}</span>
            ${suitSvg(card.suit,12,"pc-suit-bottom")}
          </div>`}
  </${tag}>`}function renderCardBack(opts={}){let{label="",count=null,interactive=!1,hinted=!1,dataAttrs=""}=opts,tag=interactive?"button":"div";return`<${tag} ${interactive?'type="button"':""} class="card-back ${interactive?"is-interactive":""} ${hinted?"is-hinted":""}" ${dataAttrs}>
    <div class="card-back-frame">
      <div class="card-back-crest">${icon("crown",18)}</div>
      ${count!==null?`<span class="card-back-count num">${count}</span>`:""}
      ${label?`<span class="card-back-label">${label}</span>`:""}
    </div>
  </${tag}>`}function calculateCardTapSum(counts={}){let jolly=Math.max(0,Number(counts.jolly)||0),pinelle=Math.max(0,Number(counts.pinelle)||0),assi=Math.max(0,Number(counts.assi)||0),figure=Math.max(0,Number(counts.figure)||0),basse=Math.max(0,Number(counts.basse)||0);return jolly*30+pinelle*20+assi*15+figure*10+basse*5}function getClosureBonusValue(rulesVariant="classic"){return rulesVariant==="international"?200:100}function getDefaultTargetScore(rulesVariant="classic"){return rulesVariant==="international"?3005:2005}function validateClosureRequirements({rulesVariant="classic",pozzettoTaken=!0,puliti=0,semipuliti=0,sporchi=0}={}){if(!pozzettoTaken)return{ok:!1,reason:"Per chiudere la smazzata devi prima aver preso il pozzetto."};let cleanCount=Math.max(0,Number(puliti)||0),dirtyCount=Math.max(0,Number(sporchi)||0)+Math.max(0,Number(semipuliti)||0),totalBurrachi=cleanCount+dirtyCount;return rulesVariant==="international"?cleanCount<1&&dirtyCount<1?{ok:!1,reason:"Per chiudere con le Regole Internazionali servono sia almeno 1 Burraco Pulito che almeno 1 Burraco Sporco."}:cleanCount<1?{ok:!1,reason:"Impossibile chiudere (Regole Internazionali): hai il Burraco Sporco, ma manca almeno 1 Burraco Pulito."}:dirtyCount<1?{ok:!1,reason:"Impossibile chiudere (Regole Internazionali): hai il Burraco Pulito, ma manca almeno 1 Burraco Sporco."}:{ok:!0,reason:""}:totalBurrachi<1?{ok:!1,reason:"Per chiudere la smazzata serve almeno un Burraco (7+ carte) della tua squadra."}:{ok:!0,reason:""}}function calculateTeamHandScore(input={}){let rulesVariant=input.rulesVariant==="international"?"international":"classic";if(input.entryMode==="fast"){let basePoints2=Math.trunc(Number(input.baseInput)||0),netCardPoints2=Math.trunc(Number(input.cardInput)||0),totalPoints2=basePoints2+netCardPoints2;return{entryMode:"fast",rulesVariant,baseInput:basePoints2,cardInput:netCardPoints2,closed:!1,missedPozzetto:!1,puliti:0,semipuliti:0,sporchi:0,tablePoints:netCardPoints2>=0?netCardPoints2:0,handPoints:netCardPoints2<0?Math.abs(netCardPoints2):0,closureBonus:0,pozzettoPenalty:0,pulitiPoints:0,semipulitiPoints:0,sporchiPoints:0,basePoints:basePoints2,netCardPoints:netCardPoints2,totalPoints:totalPoints2}}let closed=!!input.closed,missedPozzetto=!!input.missedPozzetto,puliti=Math.max(0,Math.floor(Number(input.puliti)||0)),semipuliti=Math.max(0,Math.floor(Number(input.semipuliti)||0)),sporchi=Math.max(0,Math.floor(Number(input.sporchi)||0)),tablePoints=Math.max(0,Math.floor(Number(input.tablePoints)||0)),handPoints=Math.max(0,Math.floor(Number(input.handPoints)||0)),closureBonus=closed?getClosureBonusValue(rulesVariant):0,pozzettoPenalty=missedPozzetto?-100:0,pulitiPoints=puliti*200,semipulitiPoints=semipuliti*150,sporchiPoints=sporchi*100,basePoints=closureBonus+pozzettoPenalty+pulitiPoints+semipulitiPoints+sporchiPoints,netCardPoints=tablePoints-handPoints,totalPoints=basePoints+netCardPoints;return{entryMode:"detailed",rulesVariant,baseInput:basePoints,cardInput:netCardPoints,closed,missedPozzetto,puliti,semipuliti,sporchi,tablePoints,handPoints,closureBonus,pozzettoPenalty,pulitiPoints,semipulitiPoints,sporchiPoints,basePoints,netCardPoints,totalPoints}}function splitPairPoints(totalPoints){return Math.round((Number(totalPoints)||0)/2)}function computeThreePlayerPairing(soloSeat=0){let s=((Number(soloSeat)||0)%3+3)%3,pair=[0,1,2].filter(idx=>idx!==s);return{soloSeat:s,pair}}function computeFivePlayerPairings(soloSeat=0,pairMode="crossed"){let s=((Number(soloSeat)||0)%5+5)%5,rem=[(s+1)%5,(s+2)%5,(s+3)%5,(s+4)%5];return pairMode==="adjacent1"?{soloSeat:s,pairA:[rem[0],rem[1]],pairB:[rem[2],rem[3]]}:pairMode==="adjacent2"?{soloSeat:s,pairA:[rem[0],rem[3]],pairB:[rem[1],rem[2]]}:{soloSeat:s,pairA:[rem[0],rem[2]],pairB:[rem[1],rem[3]]}}function computeSixPlayerPairs(){return[{teamIndex:0,label:"Coppia 1",seatsLabel:"Posti 1 e 4",memberSeats:[0,3]},{teamIndex:1,label:"Coppia 2",seatsLabel:"Posti 2 e 5",memberSeats:[1,4]},{teamIndex:2,label:"Coppia 3",seatsLabel:"Posti 3 e 6",memberSeats:[2,5]}]}function formatSignedPoints(n){let val=Number(n)||0;return val>=0?`+${val}`:`${val}`}function escapeHtml(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function createDefaultSetupDraft(settings={}){let rulesVariant=settings.rulesVariant==="international"?"international":"classic";return{rulesVariant,mode:"4p",targetType:rulesVariant==="international"?"3005":"2005",fixedHands:0,split3pPair:!0,names2p:[settings.playerName||"Giocatore 1","Giocatore 2"],teamNames4p:["Noi","Loro"],seatNames4p:[settings.playerName||"Giocatore 1","Avversario 1","Compagno","Avversario 2"],names3p:[settings.playerName||"Giocatore 1","Giocatore 2","Giocatore 3"],names5p:[settings.playerName||"Giocatore 1","Giocatore 2","Giocatore 3","Giocatore 4","Giocatore 5"],teamNames6p:["Coppia 1","Coppia 2","Coppia 3"],seatNames6p:[settings.playerName||"Giocatore 1","Giocatore 2","Giocatore 3","Compagno 1","Giocatore 5","Giocatore 6"],activeInputKey:"teamNames4p.0"}}var skMatchSeq=1;function createScorekeeperMatchFromDraft(draft){let rulesVariant=draft.rulesVariant==="international"?"international":"classic",isIntl=rulesVariant==="international",mode=draft.mode,defaultTarget=getDefaultTargetScore(rulesVariant),targetScore=draft.targetType==="libero"?0:Number(draft.targetType)||defaultTarget,fixedHands=draft.targetType==="libero"&&Number(draft.fixedHands)||0,entries=[],dealerOrder=[],seatNames=[];if(mode==="2p"){let n0=draft.names2p[0]?.trim()||"Giocatore 1",n1=draft.names2p[1]?.trim()||"Giocatore 2";entries=[{id:"e0",name:n0,subtitle:"Singolo",totalScore:0},{id:"e1",name:n1,subtitle:"Singolo",totalScore:0}],dealerOrder=[n0,n1],seatNames=[n0,n1]}else if(mode==="3p"){let n0=draft.names3p[0]?.trim()||"Giocatore 1",n1=draft.names3p[1]?.trim()||"Giocatore 2",n2=draft.names3p[2]?.trim()||"Giocatore 3",subSuffix=isIntl?"Tutti contro Tutti • Pozzo 11":"3 Gioc.";entries=[{id:"e0",name:n0,subtitle:`Posto 1 • ${subSuffix}`,totalScore:0},{id:"e1",name:n1,subtitle:`Posto 2 • ${subSuffix}`,totalScore:0},{id:"e2",name:n2,subtitle:`Posto 3 • ${subSuffix}`,totalScore:0}],dealerOrder=[n0,n1,n2],seatNames=[n0,n1,n2]}else if(mode==="5p"){let names=[0,1,2,3,4].map(i=>draft.names5p?.[i]?.trim()||`Giocatore ${i+1}`);entries=names.map((name,idx)=>({id:`e${idx}`,name,subtitle:`Posto ${idx+1} • Classifica Indiv.`,totalScore:0})),dealerOrder=[...names],seatNames=[...names]}else if(mode==="6p"){let pairs=computeSixPlayerPairs(),seats=[0,1,2,3,4,5].map(i=>draft.seatNames6p?.[i]?.trim()||`Giocatore ${i+1}`),tNames=[0,1,2].map(i=>draft.teamNames6p?.[i]?.trim()||pairs[i].label);entries=pairs.map((p,idx)=>{let[sA,sB]=p.memberSeats;return{id:`e${idx}`,name:tNames[idx],subtitle:`${p.seatsLabel}: ${seats[sA]} & ${seats[sB]}`,seatsLabel:p.seatsLabel,memberSeats:p.memberSeats,totalScore:0}}),dealerOrder=[...seats],seatNames=[...seats]}else{let t0=draft.teamNames4p[0]?.trim()||"Noi",t1=draft.teamNames4p[1]?.trim()||"Loro",s0=draft.seatNames4p[0]?.trim()||`${t0} (1)`,s1=draft.seatNames4p[1]?.trim()||`${t1} (1)`,s2=draft.seatNames4p[2]?.trim()||`${t0} (2)`,s3=draft.seatNames4p[3]?.trim()||`${t1} (2)`;entries=[{id:"e0",name:t0,subtitle:`${s0} & ${s2}`,totalScore:0},{id:"e1",name:t1,subtitle:`${s1} & ${s3}`,totalScore:0}],dealerOrder=[s0,s1,s2,s3],seatNames=[s0,s1,s2,s3]}return{id:`sk_${Date.now()}_${skMatchSeq++}`,createdAt:Date.now(),rulesVariant,mode,targetScore,fixedHands,split3pPair:draft.split3pPair!==!1,entries,seatNames,dealerOrder,dealerIndex:0,hands:[],expandedHandId:null}}function refreshThreePlayerFormLabels(form,skEntries){if(!form||!form.isThreePlayer||!Array.isArray(skEntries))return form;let{soloSeat,pair}=computeThreePlayerPairing(form.soloSeat),nameOf=idx=>skEntries[idx]?.name||`G${idx+1}`,splitPair=form.splitPair!==!1;return form.items[0]&&(form.items[0].entryName=`${nameOf(soloSeat)}`,form.items[0].formationBadge="Giocatore SOLO • Pozzetto 18 (100%)",form.items[0].memberSeats=[soloSeat],form.items[0].isPair=!1),form.items[1]&&(form.items[1].entryName=`${nameOf(pair[0])} & ${nameOf(pair[1])}`,form.items[1].formationBadge=splitPair?"COPPIA • Pozzetto 11 (Punti ÷ 2)":"COPPIA • Pozzetto 11 (100% a testa)",form.items[1].memberSeats=pair,form.items[1].isPair=splitPair),form}function refreshFivePlayerFormLabels(form,skEntries){if(!form||!form.isFivePlayer||!Array.isArray(skEntries))return form;let{soloSeat,pairA,pairB}=computeFivePlayerPairings(form.soloSeat,form.pairMode),nameOf=idx=>skEntries[idx]?.name||`G${idx+1}`;return form.items[0]&&(form.items[0].entryName=`${nameOf(soloSeat)}`,form.items[0].formationBadge="Singolo • Pozzetto 18 (100%)",form.items[0].memberSeats=[soloSeat],form.items[0].isPair=!1),form.items[1]&&(form.items[1].entryName=`${nameOf(pairA[0])} & ${nameOf(pairA[1])}`,form.items[1].formationBadge="Coppia A • Pozzetto 11 (÷2)",form.items[1].memberSeats=pairA,form.items[1].isPair=!0),form.items[2]&&(form.items[2].entryName=`${nameOf(pairB[0])} & ${nameOf(pairB[1])}`,form.items[2].formationBadge="Coppia B • Pozzetto 11 (÷2)",form.items[2].memberSeats=pairB,form.items[2].isPair=!0),form}function makeEmptyCalcItem(entryId,entryName,prev=null,entryMode="fast",rulesVariant="classic"){let prevBase=prev?Number(prev.basePoints??prev.baseInput??0):"",prevCard=prev?Number(prev.netCardPoints??prev.cardInput??0):"";return{entryId,entryName,entryMode,rulesVariant,formationBadge:"",memberSeats:[],isPair:!1,baseInput:prev?prevBase:"",cardInput:prev?prevCard:"",closed:!!prev?.closed,missedPozzetto:!!prev?.missedPozzetto,puliti:prev?.puliti??0,semipuliti:prev?.semipuliti??0,sporchi:prev?.sporchi??0,tablePoints:prev?.tablePoints??0,handPoints:prev?.handPoints??0,openTapCalc:null,tapCounts:{table:{jolly:0,pinelle:0,assi:0,figure:0,basse:0},hand:{jolly:0,pinelle:0,assi:0,figure:0,basse:0}}}}function setSmazzataFormEntryMode(form,nextMode){if(!form||nextMode!=="fast"&&nextMode!=="detailed"||form.entryMode===nextMode)return;let rulesVariant=form.rulesVariant||"classic",closeBonus=getClosureBonusValue(rulesVariant);form.items.forEach(item=>{if(item.rulesVariant=rulesVariant,nextMode==="fast"){let calc=calculateTeamHandScore({...item,rulesVariant,entryMode:"detailed"});item.baseInput=calc.basePoints!==0?calc.basePoints:item.baseInput||"",item.cardInput=calc.netCardPoints!==0?calc.netCardPoints:item.cardInput||""}else{let fastBase=Math.trunc(Number(item.baseInput)||0),fastCard=Math.trunc(Number(item.cardInput)||0);if(item.tablePoints===0&&item.handPoints===0&&fastCard!==0&&(fastCard>0?item.tablePoints=fastCard:item.handPoints=Math.abs(fastCard)),!item.closed&&!item.missedPozzetto&&item.puliti===0&&item.semipuliti===0&&item.sporchi===0&&fastBase!==0){if(fastBase===-100)item.missedPozzetto=!0;else if(fastBase>0){let rem=fastBase;rem%100===50&&(item.semipuliti=1,rem-=150),closeBonus===100?(rem>=200&&(item.puliti=Math.floor(rem/200),rem-=item.puliti*200),rem>=100&&(item.closed=!0,rem-=100)):(rem>=500&&(item.closed=!0,item.puliti=1,item.sporchi=1,rem-=500),rem>=200&&(item.puliti+=Math.floor(rem/200),rem-=Math.floor(rem/200)*200),rem>=100&&(item.sporchi+=Math.floor(rem/100)))}}}item.entryMode=nextMode}),form.entryMode=nextMode}function createSmazzataFormDraft(skMatch,existingHand=null,preferredMode="fast"){let rulesVariant=skMatch.rulesVariant==="international"?"international":"classic",isIntl=rulesVariant==="international",detectedMode=existingHand?.entryMode||(existingHand?.results?.[0]?.entryMode==="detailed"?"detailed":preferredMode);if(skMatch.mode==="3p"&&!isIntl){let meta=existingHand?.threePlayerMeta||null,soloSeat=meta&&Number(meta.soloSeat)||0,splitPair=meta?meta.splitPair!==!1:skMatch.split3pPair!==!1,prevFormations=meta?.formations||[],items2=[makeEmptyCalcItem("f3_solo","Giocatore SOLO",prevFormations[0],detectedMode,rulesVariant),makeEmptyCalcItem("f3_pair","COPPIA",prevFormations[1],detectedMode,rulesVariant)],form={editingHandId:existingHand?existingHand.id:null,handNumber:existingHand?existingHand.number:skMatch.hands.length+1,entryMode:detectedMode,rulesVariant,isThreePlayer:!0,isThreePlayerIntl:!1,isFivePlayer:!1,isSixPlayer:!1,soloSeat,splitPair,playerNames:skMatch.entries.map(e=>e.name),items:items2};return refreshThreePlayerFormLabels(form,skMatch.entries),form}if(skMatch.mode==="5p"){let meta=existingHand?.fivePlayerMeta||null,soloSeat=meta&&Number(meta.soloSeat)||0,pairMode=meta?.pairMode||"crossed",prevFormations=meta?.formations||[],items2=[makeEmptyCalcItem("f_solo","Singolo",prevFormations[0],detectedMode,rulesVariant),makeEmptyCalcItem("f_pairA","Coppia A",prevFormations[1],detectedMode,rulesVariant),makeEmptyCalcItem("f_pairB","Coppia B",prevFormations[2],detectedMode,rulesVariant)],form={editingHandId:existingHand?existingHand.id:null,handNumber:existingHand?existingHand.number:skMatch.hands.length+1,entryMode:detectedMode,rulesVariant,isThreePlayer:!1,isThreePlayerIntl:!1,isFivePlayer:!0,isSixPlayer:!1,soloSeat,pairMode,playerNames:skMatch.entries.map(e=>e.name),items:items2};return refreshFivePlayerFormLabels(form,skMatch.entries),form}let items=skMatch.entries.map((entry,idx)=>{let prev=existingHand?.results?.[idx],it=makeEmptyCalcItem(entry.id,entry.name,prev,detectedMode,rulesVariant);return skMatch.mode==="3p"&&isIntl?it.formationBadge=`Posto ${idx+1} • Tutti contro Tutti (Pozzo 11)`:skMatch.mode==="6p"&&(it.formationBadge=`${entry.seatsLabel||`Coppia ${idx+1}`} • ${entry.subtitle?.split(": ")[1]||""}`),it});return{editingHandId:existingHand?existingHand.id:null,handNumber:existingHand?existingHand.number:skMatch.hands.length+1,entryMode:detectedMode,rulesVariant,isThreePlayer:!1,isThreePlayerIntl:skMatch.mode==="3p"&&isIntl,isFivePlayer:!1,isSixPlayer:skMatch.mode==="6p",items}}function recomputeScorekeeperTotals(skMatch){for(let e of skMatch.entries)e.totalScore=0;skMatch.hands.forEach((h,index)=>{h.number=index+1,h.results.forEach((res,entryIdx)=>{skMatch.entries[entryIdx]&&(skMatch.entries[entryIdx].totalScore+=res.totalPoints,res.runningTotal=skMatch.entries[entryIdx].totalScore)})})}function checkScorekeeperVictory(skMatch){if(!skMatch||skMatch.hands.length===0)return null;let sorted=[...skMatch.entries].sort((a,b)=>b.totalScore-a.totalScore),top=sorted[0],second=sorted[1],uniqueLeader=!second||top.totalScore>second.totalScore;return skMatch.targetScore>0&&top.totalScore>=skMatch.targetScore&&uniqueLeader||skMatch.fixedHands>0&&skMatch.hands.length>=skMatch.fixedHands&&uniqueLeader?top:null}function formatSuspendedTimestamp(ts){if(!ts)return"—";try{return new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(ts))}catch{return new Date(ts).toLocaleString("it-IT")}}function getScorekeeperShortModeLabel(sk){let isIntl=sk?.rulesVariant==="international";return sk?.mode==="2p"?"2 Giocatori (1v1)":sk?.mode==="3p"?isIntl?"3 Giocatori (Tutti vs Tutti)":"3 Giocatori (Solo vs Coppia)":sk?.mode==="5p"?"5 Giocatori (3 Mazzi)":sk?.mode==="6p"?"6 Giocatori (3 Coppie)":"4 Giocatori a Coppie"}function renderActiveScorekeeperReturnBanner(sk){if(!sk)return"";let entries=Array.isArray(sk.entries)?sk.entries:[],handsCount=Array.isArray(sk.hands)?sk.hands.length:0,scoresSummary=entries.map(e=>`${e.name}: ${e.totalScore} pt`).join(" • ");return`
  <div class="active-match-return-banner num">
    <div class="active-match-return-info">
      <span class="active-match-return-tag">${icon("scoreboard",14)} Partita Segnapunti attualmente attiva</span>
      <div class="active-match-return-title">${escapeHtml(getScorekeeperShortModeLabel(sk))} • ${handsCount} ${handsCount===1?"smazzata":"smazzate"}</div>
      <div class="active-match-return-sub">${escapeHtml(scoresSummary)}</div>
    </div>
    <div class="active-match-return-actions">
      <button type="button" class="btn btn-ghost" data-action="sk-suspend-match">
        ${icon("pause",15)} Sospendi Attuale
      </button>
      <button type="button" class="btn btn-gold" data-action="sk-back-to-active">
        ${icon("play",15)} Torna alla Partita
      </button>
    </div>
  </div>`}function renderSuspendedScorekeeperSection(suspendedList=[],{showWhenEmpty=!0}={}){let items=Array.isArray(suspendedList)?suspendedList:[];return items.length===0?showWhenEmpty?`
    <section class="suspended-section is-empty-compact" aria-label="Partite sospese Segnapunti">
      <div class="suspended-header">
        <div class="suspended-title-group">
          <h2 class="suspended-title">${icon("pause",18)} Partite sospese</h2>
          <span class="suspended-count-pill num">0</span>
        </div>
      </div>
      <p class="suspended-empty-note">
        Nessuna partita Segnapunti in pausa. Durante una partita premi <strong>Sospendi</strong> per metterla da parte, iniziarne una nuova e riprenderla quando vuoi.
      </p>
    </section>`:"":`
  <section class="suspended-section" aria-label="Partite sospese Segnapunti">
    <div class="suspended-header">
      <div class="suspended-title-group">
        <h2 class="suspended-title">${icon("pause",18)} Partite sospese</h2>
        <span class="suspended-count-pill num">${items.length}</span>
      </div>
      <span style="font-size:0.78rem; color:var(--text-muted);">Riprendi da dove avevi lasciato</span>
    </div>

    <div class="suspended-list">
      ${items.map(item=>{let isIntl=item.rulesVariant==="international",entries=Array.isArray(item.entries)?item.entries:[],handsCount=Array.isArray(item.hands)?item.hands.length:0,maxScore=entries.length?Math.max(...entries.map(e=>Number(e.totalScore)||0)):0,leadersCount=entries.filter(e=>(Number(e.totalScore)||0)===maxScore).length,dealerOrder=Array.isArray(item.dealerOrder)?item.dealerOrder:[],dealerName=dealerOrder.length>0?dealerOrder[(item.dealerIndex||0)%dealerOrder.length]:"",targetDesc=item.targetScore>0?`Ob. ${item.targetScore} pt`:item.fixedHands>0?`${handsCount}/${item.fixedHands} mani`:"Libera";return`
          <div class="suspended-item" data-suspended-sk-id="${escapeHtml(item.id)}">
            <div class="suspended-item-body">
              <div class="suspended-item-top">
                <div class="suspended-badges">
                  <span class="suspended-mode-tag ${isIntl?"is-intl":""}">
                    ${icon(isIntl?"crown":"scoreboard",13)}
                    ${escapeHtml(getScorekeeperShortModeLabel(item))} • ${isIntl?"Internazionali":"Normali"}
                  </span>
                </div>
                <span class="suspended-date num">
                  ${icon("clock",13)}
                  ${escapeHtml(formatSuspendedTimestamp(item.suspendedAt||item.createdAt))}
                </span>
              </div>

              <div class="suspended-scores-row num">
                ${entries.map(entry=>{let score=Number(entry.totalScore)||0,isLeader=handsCount>0&&score===maxScore&&leadersCount===1;return`
                    <span class="suspended-score-chip ${isLeader?"is-leader":""}">
                      ${isLeader?icon("crown",13):""}
                      <span>${escapeHtml(entry.name)}:</span>
                      <strong>${score} pt</strong>
                    </span>`}).join("")}
              </div>

              <div class="suspended-meta-row num">
                <span><strong>${handsCount}</strong> ${handsCount===1?"smazzata":"smazzate"}</span>
                <span>•</span>
                <span>${escapeHtml(targetDesc)}</span>
                ${dealerName?`<span>•</span><span>Mazziere: ${escapeHtml(dealerName)}</span>`:""}
              </div>
            </div>

            <div class="suspended-actions">
              <button
                type="button"
                class="btn btn-gold suspended-btn-resume"
                data-action="sk-resume-suspended"
                data-suspended-id="${escapeHtml(item.id)}"
              >
                ${icon("play",14)} Riprendi
              </button>
              <button
                type="button"
                class="btn btn-danger suspended-btn-delete"
                data-action="sk-delete-suspended"
                data-suspended-id="${escapeHtml(item.id)}"
                title="Elimina partita sospesa"
                aria-label="Elimina partita sospesa"
              >
                ${icon("trash",15)} Elimina
              </button>
            </div>
          </div>`}).join("")}
    </div>
  </section>`}function renderSegnapuntiSection(state2,uiState2={}){let sk=state2.activeScorekeeper,suspended=Array.isArray(state2.suspendedScorekeeper)?state2.suspendedScorekeeper:[];if(!sk||!!uiState2.viewingSkSetup){let setupCardHtml=renderScorekeeperSetup(state2,uiState2.skDraft),activeBannerHtml=sk?renderActiveScorekeeperReturnBanner(sk):"";return suspended.length>0?`<div class="setup-stack">
        ${activeBannerHtml}
        ${renderSuspendedScorekeeperSection(suspended,{showWhenEmpty:!0})}
        ${setupCardHtml}
      </div>`:`<div class="setup-stack">
      ${activeBannerHtml}
      ${setupCardHtml}
      ${renderSuspendedScorekeeperSection(suspended,{showWhenEmpty:!0})}
    </div>`}return renderActiveScoreboard(sk,suspended)}function renderRecentChipsRow(recents,fillAction){return!recents||recents.length===0?"":`
  <div class="chips-row">
    <span style="font-size:0.75rem; color:var(--text-muted); align-self:center; margin-right:2px;">Scelta rapida:</span>
    ${recents.map(name=>`
      <span class="name-chip-group">
        <button type="button" class="name-chip-main" data-action="${fillAction}" data-name="${escapeHtml(name)}">${escapeHtml(name)}</button>
        <button type="button" class="name-chip-del" data-action="remove-recent-name" data-name="${escapeHtml(name)}" title="Rimuovi ${escapeHtml(name)} dalla scelta rapida" aria-label="Rimuovi ${escapeHtml(name)}">×</button>
      </span>`).join("")}
  </div>`}function renderScorekeeperSetup(state2,draft){let recents=state2.settings.recentNames||[],isIntl=draft.rulesVariant==="international",targetOptions=isIntl?[{val:"1505",label:"1505 pt",sub:"Partita breve"},{val:"2005",label:"2005 pt",sub:"Durata media"},{val:"3005",label:"3005 pt",sub:"Internazionale"},{val:"libero",label:"Libero / Smazzate",sub:"Senza limite o turni fissi"}]:[{val:"1005",label:"1005 pt",sub:"Partita veloce"},{val:"1505",label:"1505 pt",sub:"Partita media"},{val:"2005",label:"2005 pt",sub:"Classica da club"},{val:"libero",label:"Libero / Smazzate",sub:"Senza limite o turni fissi"}],nameInputsHtml=(()=>{if(draft.mode==="2p")return`<div class="calc-grid cols-2">
        <div class="field-group">
          <label class="field-label">Giocatore 1</label>
          <input type="text" class="text-input" data-sk-input="names2p.0" value="${escapeHtml(draft.names2p[0])}" maxlength="28" />
        </div>
        <div class="field-group">
          <label class="field-label">Giocatore 2</label>
          <input type="text" class="text-input" data-sk-input="names2p.1" value="${escapeHtml(draft.names2p[1])}" maxlength="28" />
        </div>
      </div>`;if(draft.mode==="3p")return isIntl?`
        <div class="club-badge badge-intl" style="margin-bottom:12px; border-radius:12px; padding:9px 13px; line-height:1.4;">
          ${icon("layers",17)}
          <span><strong>3 Giocatori Internazionale (Tutti contro Tutti):</strong> ognuno gioca da sé con <strong>3 pozzetti da 11 carte</strong> e 3 punteggi separati (Chiusura +200 con 1 Pulito + 1 Sporco).</span>
        </div>
        <div class="calc-grid cols-3">
          ${[0,1,2].map(i=>`<div class="field-group" style="margin-bottom:10px;">
              <label class="field-label">Posto ${i+1} (Singolo • Pozzo 11)</label>
              <input type="text" class="text-input" data-sk-input="names3p.${i}" value="${escapeHtml(draft.names3p[i])}" maxlength="28" />
            </div>`).join("")}
        </div>`:`
      <div class="club-badge badge-gold" style="margin-bottom:12px; border-radius:12px; padding:8px 12px; line-height:1.35;">
        ${icon("layers",17)}
        <span>Modalità 3 Giocatori (Normali): in ogni mano scegli chi gioca <strong>SOLO</strong> (Pozzetto 18) e inserisci solo Base + Carte per Solo e Coppia!</span>
      </div>
      <div class="calc-grid cols-3">
        ${[0,1,2].map(i=>`<div class="field-group" style="margin-bottom:10px;">
            <label class="field-label">Giocatore ${i+1}</label>
            <input type="text" class="text-input" data-sk-input="names3p.${i}" value="${escapeHtml(draft.names3p[i])}" maxlength="28" />
          </div>`).join("")}
      </div>
      <div style="margin-top:4px; margin-bottom:6px; display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border-radius:12px; background:var(--surface-inset); border:1px solid var(--border-subtle);">
        <span style="font-size:0.84rem; font-weight:600; color:var(--text-secondary);">Dividi per 2 il totale della Coppia (÷2)</span>
        <button type="button" class="toggle-chip ${draft.split3pPair!==!1?"is-on-gold":""}" style="min-height:38px; min-width:86px;" data-action="sk-toggle-3p-split">
          ${draft.split3pPair!==!1?`${icon("check",15)} Sì (÷2)`:"No (100%)"}
        </button>
      </div>`;if(draft.mode==="5p"){let names5p=draft.names5p||["Giocatore 1","Giocatore 2","Giocatore 3","Giocatore 4","Giocatore 5"];return`
      <div class="club-badge badge-gold" style="margin-bottom:14px; border-radius:12px; padding:9px 13px; line-height:1.4;">
        ${icon("layers",18)}
        <span><strong>Modalità 5 Giocatori (3 Mazzi • 162 carte):</strong> inserisci i nomi nell’ordine di seduta. In ogni mano scegli chi gioca <strong>SOLO</strong> (Pozzo 18) e inserisci solo Base + Carte per Singolo e le 2 Coppie incrociate (÷2)!</span>
      </div>
      <div class="calc-grid cols-5-inputs">
        ${[0,1,2,3,4].map(i=>`<div class="field-group" style="margin-bottom:8px;">
            <label class="field-label">Posto ${i+1}${i===0?" (1° Mazziere)":""}</label>
            <input type="text" class="text-input" data-sk-input="names5p.${i}" value="${escapeHtml(names5p[i]||`Giocatore ${i+1}`)}" maxlength="24" />
          </div>`).join("")}
      </div>`}if(draft.mode==="6p"){let pairs=computeSixPlayerPairs(),tNames=draft.teamNames6p||["Coppia 1","Coppia 2","Coppia 3"],sNames=draft.seatNames6p||["Giocatore 1","Giocatore 2","Giocatore 3","Compagno 1","Giocatore 5","Giocatore 6"];return`
      <div class="club-badge ${isIntl?"badge-intl":"badge-gold"}" style="margin-bottom:14px; border-radius:12px; padding:9px 13px; line-height:1.4;">
        ${icon("layers",18)}
        <span><strong>Modalità 6 Giocatori a 3 Coppie Incrociate (3 Mazzi • 3 Pozzetti da 11):</strong> sedute incrociate al tavolo — <strong>Coppia 1 (Posti 1 e 4)</strong>, <strong>Coppia 2 (Posti 2 e 5)</strong>, <strong>Coppia 3 (Posti 3 e 6)</strong>.</span>
      </div>
      <div class="calc-grid cols-3">
        ${pairs.map((pair,idx)=>{let[sA,sB]=pair.memberSeats;return`
            <div class="club-card" style="padding:13px;">
              <div class="field-group" style="margin-bottom:10px;">
                <label class="field-label">${pair.label} (${pair.seatsLabel})</label>
                <input type="text" class="text-input" data-sk-input="teamNames6p.${idx}" value="${escapeHtml(tNames[idx]||pair.label)}" maxlength="26" />
              </div>
              <div class="calc-grid cols-2" style="gap:8px;">
                <div>
                  <label class="field-label" style="font-size:0.71rem;">Posto ${sA+1}${sA===0?" (1° Maz.)":""}</label>
                  <input type="text" class="text-input" data-sk-input="seatNames6p.${sA}" value="${escapeHtml(sNames[sA]||`Giocatore ${sA+1}`)}" maxlength="22" />
                </div>
                <div>
                  <label class="field-label" style="font-size:0.71rem;">Posto ${sB+1} (Di fronte)</label>
                  <input type="text" class="text-input" data-sk-input="seatNames6p.${sB}" value="${escapeHtml(sNames[sB]||`Giocatore ${sB+1}`)}" maxlength="22" />
                </div>
              </div>
            </div>`}).join("")}
      </div>`}return`<div class="calc-grid cols-2">
      <div class="club-card" style="padding:14px;">
        <div class="field-group">
          <label class="field-label">Nome Squadra 1</label>
          <input type="text" class="text-input" data-sk-input="teamNames4p.0" value="${escapeHtml(draft.teamNames4p[0])}" maxlength="28" />
        </div>
        <div class="calc-grid cols-2" style="gap:8px;">
          <div>
            <label class="field-label" style="font-size:0.72rem;">Posto 1 (Mazziere 1°)</label>
            <input type="text" class="text-input" data-sk-input="seatNames4p.0" value="${escapeHtml(draft.seatNames4p[0])}" maxlength="22" />
          </div>
          <div>
            <label class="field-label" style="font-size:0.72rem;">Posto 3 (Compagno)</label>
            <input type="text" class="text-input" data-sk-input="seatNames4p.2" value="${escapeHtml(draft.seatNames4p[2])}" maxlength="22" />
          </div>
        </div>
      </div>
      <div class="club-card" style="padding:14px;">
        <div class="field-group">
          <label class="field-label">Nome Squadra 2</label>
          <input type="text" class="text-input" data-sk-input="teamNames4p.1" value="${escapeHtml(draft.teamNames4p[1])}" maxlength="28" />
        </div>
        <div class="calc-grid cols-2" style="gap:8px;">
          <div>
            <label class="field-label" style="font-size:0.72rem;">Posto 2 (Avversario)</label>
            <input type="text" class="text-input" data-sk-input="seatNames4p.1" value="${escapeHtml(draft.seatNames4p[1])}" maxlength="22" />
          </div>
          <div>
            <label class="field-label" style="font-size:0.72rem;">Posto 4 (Avversario)</label>
            <input type="text" class="text-input" data-sk-input="seatNames4p.3" value="${escapeHtml(draft.seatNames4p[3])}" maxlength="22" />
          </div>
        </div>
      </div>
    </div>`})();return`
  <section class="club-card-elevated ${isIntl?"is-intl-surface":""}">
    <div class="section-heading">
      <div>
        <h1 class="section-title">${icon("scoreboard",22)} Nuovo Tavolo Segnapunti</h1>
        <p class="section-desc">${isIntl?"Modalità Internazionali: Chiusura +200 pt • Obiettivo 3005 pt • Richiede 1 Burraco Pulito + 1 Burraco Sporco.":"Modalità Normali (Classiche FIBur): Chiusura +100 pt • Obiettivo 2005 pt • Inserimento rapido Base + Carte."}</p>
      </div>
      <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}">
        ${icon(isIntl?"crown":"scoreboard",14)}
        ${isIntl?"Vista Internazionali":"Vista Normali"}
      </span>
    </div>

    <div class="field-group">
      <span class="field-label">Tipologia Regole e Vista di Gioco</span>
      <div class="rules-segmented" role="radiogroup" aria-label="Tipologia regole di gioco">
        <button
          type="button"
          class="rules-seg-option ${isIntl?"":"is-selected"}"
          data-action="sk-set-rules"
          data-rules="classic"
          role="radio"
          aria-checked="${!isIntl}"
        >
          <span class="rules-seg-title">Normali <em class="rules-seg-tag">Classiche</em></span>
          <small>Chiusura +100 · 1 Burraco · Ob. 2005 pt</small>
        </button>
        <button
          type="button"
          class="rules-seg-option is-intl-opt ${isIntl?"is-selected":""}"
          data-action="sk-set-rules"
          data-rules="international"
          role="radio"
          aria-checked="${isIntl}"
        >
          <span class="rules-seg-title">Internazionali <em class="rules-seg-tag">3005</em></span>
          <small>Chiusura +200 · Pulito + Sporco · Ob. 3005 pt</small>
        </button>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">1. Modalità al Tavolo</span>
      <div class="pill-group">
        <button type="button" class="pill-option ${draft.mode==="2p"?"is-selected":""}" data-action="sk-set-mode" data-mode="2p">
          <span>2 Giocatori</span>
          <small>1 contro 1</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="3p"?"is-selected":""}" data-action="sk-set-mode" data-mode="3p">
          <span>3 Giocatori</span>
          <small>${isIntl?"Tutti contro tutti · 3×11":"Solo (18) vs Coppia (11)"}</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="4p"?"is-selected":""}" data-action="sk-set-mode" data-mode="4p">
          <span>4 Giocatori</span>
          <small>A Coppie (2 contro 2)</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="5p"?"is-selected":""}" data-action="sk-set-mode" data-mode="5p">
          <span>5 Giocatori</span>
          <small>3 Mazzi (18 + 11 + 11)</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="6p"?"is-selected":""}" data-action="sk-set-mode" data-mode="6p">
          <span>6 Giocatori</span>
          <small>3 Coppie (1-4 · 2-5 · 3-6)</small>
        </button>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">2. Squadre e Giocatori</span>
      ${nameInputsHtml}
      ${renderRecentChipsRow(recents,"sk-fill-recent")}
    </div>

    <div class="field-group">
      <span class="field-label">3. Punteggio Obiettivo</span>
      <div class="pill-group">
        ${targetOptions.map(opt=>`
          <button type="button" class="pill-option num ${draft.targetType===opt.val?"is-selected":""}" data-action="sk-set-target" data-target="${opt.val}">
            <span>${opt.label}</span>
            <small>${opt.sub}</small>
          </button>`).join("")}
      </div>
      ${draft.targetType==="libero"?`<div style="margin-top:10px; display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
              <span style="font-size:0.85rem; color:var(--text-secondary);">Limite smazzate (0 = illimitate):</span>
              <div class="pill-group" style="flex:1; min-width:220px;">
                ${[0,3,4,5,6].map(fh=>`<button type="button" class="pill-option num ${Number(draft.fixedHands)===fh?"is-selected":""}" style="min-height:40px; padding:4px 8px;" data-action="sk-set-fixed-hands" data-hands="${fh}">
                      <span>${fh===0?"Libero":`${fh} mani`}</span>
                    </button>`).join("")}
              </div>
            </div>`:""}
    </div>

    <button type="button" class="btn btn-gold btn-block" style="min-height:52px; font-size:1.02rem; margin-top:6px;" data-action="sk-start-match">
      ${icon("check",20)} Inizia Partita (${isIntl?"Regole Internazionali":"Regole Normali"})
    </button>
  </section>`}function renderSixPlayerSeatingBar(sk){if(sk.mode!=="6p")return"";let seats=Array.isArray(sk.seatNames)&&sk.seatNames.length===6?sk.seatNames:sk.dealerOrder||[];if(seats.length<6)return"";let dealerSeatIdx=sk.dealerIndex%6,pairTags=["C1 (1-4)","C2 (2-5)","C3 (3-6)","C1 (1-4)","C2 (2-5)","C3 (3-6)"];return`
  <div class="six-seats-strip num" aria-label="Disposizione sedute 6 giocatori a coppie incrociate">
    ${seats.map((name,idx)=>`
      <div class="six-seat-chip pair-${idx%3+1} ${idx===dealerSeatIdx?"is-dealer":""}">
        <span class="six-seat-pos">P${idx+1} · ${pairTags[idx]}</span>
        <strong class="six-seat-name">${escapeHtml(name)}</strong>
      </div>`).join("")}
  </div>`}function renderActiveScoreboard(sk,suspended=[]){let isIntl=sk.rulesVariant==="international",closeBonus=getClosureBonusValue(sk.rulesVariant),maxScore=Math.max(...sk.entries.map(e=>e.totalScore)),leadersCount=sk.entries.filter(e=>e.totalScore===maxScore).length,currentDealer=sk.dealerOrder[sk.dealerIndex%sk.dealerOrder.length]||"—",winner=checkScorekeeperVictory(sk),colsClass=sk.entries.length===5?"cols-5":sk.entries.length===3?"cols-3":"cols-2",modeLabel=sk.mode==="2p"?"2 Giocatori (1v1)":sk.mode==="3p"?isIntl?"3 Giocatori (Tutti contro Tutti • 3×11)":"3 Giocatori (Solo vs Coppia)":sk.mode==="5p"?"5 Giocatori (3 Mazzi • 18+11+11)":sk.mode==="6p"?"6 Giocatori • 3 Coppie (1-4 · 2-5 · 3-6)":"4 Giocatori a Coppie",targetLabel=sk.targetScore>0?`Obiettivo ${sk.targetScore} pt`:sk.fixedHands>0?`${sk.hands.length} / ${sk.fixedHands} Smazzate`:"Partita Libera";return`
  <div class="active-scoreboard-view ${isIntl?"is-intl-view":"is-classic-view"}">
    <div class="scoreboard-header-bar">
      <div class="meta-badges">
        <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}" title="${isIntl?"Regole Internazionali: Chiusura +200, richiede 1 Burraco Pulito + 1 Burraco Sporco":"Regole Normali (Classiche): Chiusura +100, richiede almeno 1 Burraco"}">
          ${icon(isIntl?"crown":"scoreboard",14)}
          ${isIntl?`Internazionali • Chiusura +${closeBonus}`:`Normali • Chiusura +${closeBonus}`}
        </span>
        <span class="club-badge">${icon("layers",15)} ${modeLabel}</span>
        <span class="club-badge num">${targetLabel}</span>
        <span class="club-badge num">Smazzate: ${sk.hands.length}</span>
        <button type="button" class="club-badge badge-gold badge-dealer" data-action="sk-cycle-dealer" title="Tocca per cambiare il Mazziere attuale">
          ${icon("dealer",16)} Mazziere: <strong>${escapeHtml(currentDealer)}</strong>
        </button>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" style="min-height:42px; padding:0 12px; font-size:0.84rem;" data-action="reg-open-rules-modal" title="Apri Regolamento in grande">
          ${icon("book",16)} Regole
        </button>
        <button type="button" class="btn btn-ghost" style="min-height:42px; padding:0 12px; font-size:0.84rem;" data-action="sk-suspend-match" title="Metti da parte questa partita in Partite sospese per iniziarne una nuova e riprenderla più avanti">
          ${icon("pause",15)} Sospendi
        </button>
        <button type="button" class="btn btn-ghost" style="min-height:42px; padding:0 13px; font-size:0.84rem;" data-action="sk-finish-or-reset">
          ${icon("refresh",16)} Nuova / Chiudi
        </button>
      </div>
    </div>

    ${isIntl?`<div class="rules-active-banner is-intl num">
            <span><strong>Vista Internazionali attiva:</strong> Chiusura <strong>+200 pt</strong> (consentita solo con <strong>1 Burraco Pulito + 1 Burraco Sporco</strong> e pozzetto preso)${sk.mode==="3p"?" • <strong>Tutti contro Tutti</strong> con 3 pozzetti da 11 carte":""}.</span>
          </div>`:`<div class="rules-active-banner is-classic num">
            <span><strong>Vista Normali (Classiche FIBur) attiva:</strong> Chiusura <strong>+100 pt</strong> (con pozzetto preso e almeno <strong>1 Burraco</strong>)${sk.mode==="3p"?" • <strong>Solo (Pozzo 18)</strong> vs <strong>Coppia (Pozzo 11)</strong>":""}.</span>
          </div>`}

    ${renderSixPlayerSeatingBar(sk)}

    ${winner?`<div class="club-card-elevated" style="border-color:var(--gold); margin-bottom:16px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:12px;">
            <div style="display:flex; align-items:center; gap:12px;">
              <div class="brand-crest" style="width:46px; height:46px;">${icon("trophy",24)}</div>
              <div>
                <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--gold); font-weight:700;">Traguardo Raggiunto</div>
                <div style="font-size:1.16rem; font-weight:800;">${escapeHtml(winner.name)} vince con <span class="num">${winner.totalScore}</span> punti!</div>
              </div>
            </div>
            <button type="button" class="btn btn-gold" data-action="sk-archive-victory">
              ${icon("trophy",18)} Archivia Vittoria nello Storico
            </button>
          </div>`:""}

    <!-- Team / Player Score Cards -->
    <div class="teams-score-grid ${colsClass}">
      ${sk.entries.map(entry=>{let isLead=sk.hands.length>0&&entry.totalScore===maxScore&&leadersCount===1,diff=entry.totalScore-maxScore,secondScore=[...sk.entries].filter(e=>e.id!==entry.id).sort((a,b)=>b.totalScore-a.totalScore)[0]?.totalScore??0,leadMargin=entry.totalScore-secondScore,pct=sk.targetScore>0?Math.max(0,Math.min(100,Math.round(Math.max(0,entry.totalScore)/sk.targetScore*100))):sk.fixedHands>0?Math.min(100,Math.round(sk.hands.length/sk.fixedHands*100)):0,diffText="Parità";return sk.hands.length>0&&(isLead?diffText=`+${leadMargin} pt`:diff<0&&(diffText=`${diff} pt`)),`
          <div class="team-score-card ${isLead?"is-leading":""} ${sk.mode==="5p"?"is-compact-5p":""}">
            <div class="team-card-top">
              <div>
                <h2 class="team-name-title">${isLead?`${icon("crown",18)} `:""}${escapeHtml(entry.name)}</h2>
                <div class="team-members-sub">${escapeHtml(entry.subtitle)}</div>
              </div>
              <span class="diff-pill num ${isLead?"is-ahead":""}">${diffText}</span>
            </div>
            <div class="team-big-score num">${entry.totalScore}</div>
            ${sk.targetScore>0?`<div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
                   <div class="progress-caption num">
                     <span>${pct}%</span>
                     <span>${Math.max(0,sk.targetScore-entry.totalScore)} mancanti</span>
                   </div>`:""}
          </div>`}).join("")}
    </div>

    <!-- Primary Action: Add New Smazzata -->
    <div style="margin-bottom:20px;">
      <button type="button" class="btn btn-gold btn-block" style="min-height:54px; font-size:1.05rem;" data-action="sk-open-new-hand">
        ${icon("plus",21)} Registra Smazzata #${sk.hands.length+1} (Base + Carte)
      </button>
    </div>

    <!-- Smazzate History Table -->
    <div class="club-card">
      <div class="section-heading" style="margin-bottom:10px;">
        <h3 class="section-title" style="font-size:1.05rem;">Storico Smazzate</h3>
        <span style="font-size:0.8rem; color:var(--text-muted);">Tocca una riga per Base + Carte</span>
      </div>

      ${sk.hands.length===0?'<p style="color:var(--text-muted); font-size:0.9rem; margin:8px 0;">Nessuna smazzata registrata. Premi "Registra Smazzata" al termine della prima mano.</p>':`<div class="hands-table-wrap">
              <table class="hands-table num">
                <thead>
                  <tr>
                    <th>#</th>
                    ${sk.entries.map(e=>`<th>${escapeHtml(e.name)}</th>`).join("")}
                    <th style="text-align:right;">Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  ${sk.hands.map(hand=>{let isExpanded=sk.expandedHandId===hand.id;return`
                      <tr data-action="sk-toggle-hand-detail" data-hand-id="${hand.id}" style="cursor:pointer;">
                        <td>
                          <strong>#${hand.number}</strong>
                          <div style="font-size:0.72rem; color:var(--text-muted);">${escapeHtml(hand.dealerName||"")}</div>
                        </td>
                        ${hand.results.map(r=>`
                          <td>
                            <div class="${r.totalPoints>=0?"pts-pos":"pts-neg"}">${formatSignedPoints(r.totalPoints)}</div>
                            ${r.roleShort?`<div style="font-size:0.68rem; color:var(--gold);">${escapeHtml(r.roleShort)}</div>`:""}
                            <div style="font-size:0.74rem; color:var(--text-muted);">Tot: ${r.runningTotal}</div>
                          </td>`).join("")}
                        <td style="text-align:right; white-space:nowrap;">
                          <button type="button" class="icon-btn" style="min-width:40px; min-height:40px; padding:0 8px;" data-action="sk-edit-hand" data-hand-id="${hand.id}" title="Modifica smazzata">
                            ${icon("edit",16)}
                          </button>
                          <button type="button" class="icon-btn" style="min-width:40px; min-height:40px; padding:0 8px; color:var(--accent-danger);" data-action="sk-delete-hand" data-hand-id="${hand.id}" title="Elimina smazzata">
                            ${icon("trash",16)}
                          </button>
                        </td>
                      </tr>
                      ${isExpanded?`<tr class="hand-row-detail">
                              <td colspan="${sk.entries.length+2}">
                                <div style="display:grid; gap:6px;">
                                  ${renderExpandedHandDetailRows(sk,hand)}
                                </div>
                              </td>
                            </tr>`:""}`}).join("")}
                </tbody>
              </table>
            </div>`}
    </div>
    ${Array.isArray(suspended)&&suspended.length>0?`<div style="margin-top:16px;">${renderSuspendedScorekeeperSection(suspended,{showWhenEmpty:!1})}</div>`:""}
  </div>`}function formatFormationSummaryLine(title,f){let tags=[];f.closed&&tags.push(`Chiusura +${f.closurePoints||100}`),f.missedPozzetto&&tags.push("Pozzo −100"),f.puliti>0&&tags.push(`${f.puliti} Pulito`),f.semipuliti>0&&tags.push(`${f.semipuliti} Semipulito`),f.sporchi>0&&tags.push(`${f.sporchi} Sporco`);let splitInfo=f.perPlayerPoints!==void 0&&f.perPlayerPoints!==f.totalPoints?` => Coppia <strong>${formatSignedPoints(f.totalPoints)}</strong> (<strong>${formatSignedPoints(f.perPlayerPoints)}</strong> a testa)`:` => <strong>${formatSignedPoints(f.totalPoints)}</strong>`;return`<div><strong>${escapeHtml(title)}:</strong> Base ${formatSignedPoints(f.basePoints)}${tags.length?` [${tags.join(", ")}]`:""} • Carte ${formatSignedPoints(f.netCardPoints)}${splitInfo}</div>`}function renderExpandedHandDetailRows(sk,hand){return hand.threePlayerMeta&&Array.isArray(hand.threePlayerMeta.formations)?hand.threePlayerMeta.formations.map(f=>formatFormationSummaryLine(f.title,f)).join(""):hand.fivePlayerMeta&&Array.isArray(hand.fivePlayerMeta.formations)?hand.fivePlayerMeta.formations.map(f=>formatFormationSummaryLine(f.title,f)).join(""):hand.results.map((r,idx)=>{let eName=sk.entries[idx]?.name||"";return formatFormationSummaryLine(eName,r)}).join("")}function renderThreePlayerFormationSelector(form){if(!form.isThreePlayer)return"";let names=form.playerNames||[],{pair}=computeThreePlayerPairing(form.soloSeat),nameOf=idx=>names[idx]||`G${idx+1}`;return`
  <div class="club-card" style="padding:12px 14px; margin-bottom:14px; border-color:var(--border-gold);">
    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
      <span class="field-label" style="margin-bottom:0;">Chi gioca SOLO? (Pozzetto da 18)</span>
      <button type="button" class="name-chip ${form.splitPair!==!1?"is-active-gold":""}" style="min-height:30px; padding:2px 10px;" data-action="sk-3p-toggle-form-split">
        Coppia (${escapeHtml(nameOf(pair[0]))} &amp; ${escapeHtml(nameOf(pair[1]))}): <strong>${form.splitPair!==!1?"Punti ÷ 2":"100% a testa"}</strong>
      </button>
    </div>
    <div class="pill-group" style="grid-template-columns: repeat(3, 1fr);">
      ${names.map((n,idx)=>`
        <button
          type="button"
          class="pill-option ${form.soloSeat===idx?"is-selected":""}"
          style="min-height:42px; padding:6px 8px;"
          data-action="sk-3p-set-solo"
          data-seat="${idx}"
        >
          <span>${escapeHtml(n)}</span>
          <small>${form.soloSeat===idx?"SOLO (18)":"In Coppia"}</small>
        </button>`).join("")}
    </div>
  </div>`}function renderFivePlayerFormationSelector(form){if(!form.isFivePlayer)return"";let names=form.playerNames||[],nameOf=idx=>names[idx]||`G${idx+1}`,crossed=computeFivePlayerPairings(form.soloSeat,"crossed"),adj1=computeFivePlayerPairings(form.soloSeat,"adjacent1"),adj2=computeFivePlayerPairings(form.soloSeat,"adjacent2"),pairOptions=[{mode:"crossed",title:"Incrociate (Automatico)",sub:`${nameOf(crossed.pairA[0])} & ${nameOf(crossed.pairA[1])}  •  ${nameOf(crossed.pairB[0])} & ${nameOf(crossed.pairB[1])}`},{mode:"adjacent1",title:"Variante 2",sub:`${nameOf(adj1.pairA[0])} & ${nameOf(adj1.pairA[1])}  •  ${nameOf(adj1.pairB[0])} & ${nameOf(adj1.pairB[1])}`},{mode:"adjacent2",title:"Variante 3",sub:`${nameOf(adj2.pairA[0])} & ${nameOf(adj2.pairA[1])}  •  ${nameOf(adj2.pairB[0])} & ${nameOf(adj2.pairB[1])}`}];return`
  <div class="club-card" style="padding:12px 14px; margin-bottom:14px; border-color:var(--border-gold);">
    <div style="margin-bottom:10px;">
      <span class="field-label" style="margin-bottom:6px;">Chi gioca SOLO? (Pozzetto da 18)</span>
      <div class="pill-group" style="grid-template-columns: repeat(auto-fit, minmax(92px, 1fr));">
        ${names.map((n,idx)=>`
          <button
            type="button"
            class="pill-option ${form.soloSeat===idx?"is-selected":""}"
            style="min-height:42px; padding:5px 8px;"
            data-action="sk-5p-set-solo"
            data-seat="${idx}"
          >
            <span>${escapeHtml(n)}</span>
            <small>${form.soloSeat===idx?"SOLO (18)":`Posto ${idx+1}`}</small>
          </button>`).join("")}
      </div>
    </div>

    <div>
      <span class="field-label" style="margin-bottom:6px;">Accoppiamento degli altri 4 (Pozzetti 11 • ÷2)</span>
      <div class="pill-group">
        ${pairOptions.map(opt=>`
          <button
            type="button"
            class="pill-option ${form.pairMode===opt.mode?"is-selected":""}"
            style="min-height:44px; padding:5px 8px;"
            data-action="sk-5p-set-pairmode"
            data-pairmode="${opt.mode}"
          >
            <span style="font-size:0.81rem;">${opt.title}</span>
            <small style="font-size:0.7rem;">${escapeHtml(opt.sub)}</small>
          </button>`).join("")}
      </div>
    </div>
  </div>`}function renderFastItemPanel(item,idx){let calc=calculateTeamHandScore(item),perCapita=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,isIntl=item.rulesVariant==="international";return`
  <div class="calc-team-panel is-fast-panel" data-is-pair="${item.isPair?"1":"0"}">
    <div class="calc-panel-header" style="flex-wrap:wrap; gap:6px; padding-bottom:10px; margin-bottom:10px;">
      <div>
        ${item.formationBadge?`<div style="font-size:0.7rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--gold); margin-bottom:1px;">${escapeHtml(item.formationBadge)}</div>`:""}
        <strong style="font-size:1.04rem;">${escapeHtml(item.entryName)}</strong>
      </div>
      <span class="club-badge badge-gold num" data-panel-total-badge="${idx}" style="font-size:0.86rem;">
        ${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} (${formatSignedPoints(perCapita)} a testa)`:`Totale: ${formatSignedPoints(calc.totalPoints)}`}
      </span>
    </div>

    <div class="fast-inputs-grid">
      <!-- 1. BASE / BURRACHI -->
      <div class="fast-field-box">
        <label class="fast-field-label" for="sk-fast-base-${idx}">Base / Burrachi</label>
        <input
          id="sk-fast-base-${idx}"
          type="number"
          inputmode="numeric"
          step="50"
          placeholder="0"
          class="num-input is-fast-big num"
          data-sk-fast-input="${idx}.baseInput"
          value="${item.baseInput!==""&&item.baseInput!==null?item.baseInput:""}"
        />
        <div class="fast-quick-chips num">
          <button type="button" class="quick-pts-chip" data-action="sk-fast-add-base" data-idx="${idx}" data-delta="200" title="${isIntl?"Aggiungi Burraco Pulito o Chiusura Internazionale (+200)":"Aggiungi Burraco Pulito (+200)"}">+200</button>
          <button type="button" class="quick-pts-chip" data-action="sk-fast-add-base" data-idx="${idx}" data-delta="150" title="Aggiungi Burraco Semipulito (+150)">+150</button>
          <button type="button" class="quick-pts-chip" data-action="sk-fast-add-base" data-idx="${idx}" data-delta="100" title="${isIntl?"Aggiungi Burraco Sporco (+100)":"Aggiungi Burraco Sporco o Chiusura (+100)"}">+100</button>
          <button type="button" class="quick-pts-chip is-neg" data-action="sk-fast-add-base" data-idx="${idx}" data-delta="-100" title="Sottrai Pozzetto non preso (-100)">−100</button>
          <button type="button" class="quick-pts-chip is-clear" data-action="sk-fast-clear-field" data-idx="${idx}" data-field="baseInput" title="Azzera Base">0</button>
        </div>
      </div>

      <!-- 2. PUNTI CARTE -->
      <div class="fast-field-box">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:5px;">
          <label class="fast-field-label" style="margin-bottom:0;" for="sk-fast-card-${idx}">Punti Carte</label>
          <button type="button" class="quick-pts-chip" style="min-height:24px; padding:0 7px; font-size:0.7rem;" data-action="sk-fast-flip-sign" data-idx="${idx}" data-field="cardInput" title="Cambia segno + / −">+/−</button>
        </div>
        <input
          id="sk-fast-card-${idx}"
          type="number"
          inputmode="numeric"
          step="5"
          placeholder="0"
          class="num-input is-fast-big num"
          data-sk-fast-input="${idx}.cardInput"
          value="${item.cardInput!==""&&item.cardInput!==null?item.cardInput:""}"
        />
        <div style="font-size:0.71rem; color:var(--text-muted); margin-top:5px;">
          Netto carte (tavola − mano). Usa <strong>+/−</strong> se negativo.
        </div>
      </div>
    </div>

    <div class="live-formula-bar num" data-live-formula="${idx}" style="margin-top:10px; padding:9px 12px;">
      <span>Base <strong>${formatSignedPoints(calc.basePoints)}</strong> + Carte <strong>${formatSignedPoints(calc.netCardPoints)}</strong></span>
      <strong>${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} • A testa: ${formatSignedPoints(perCapita)}`:`Tot: ${formatSignedPoints(calc.totalPoints)}`}</strong>
    </div>
  </div>`}function renderDetailedItemPanel(item,idx){let calc=calculateTeamHandScore(item),perCapita=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,isIntl=item.rulesVariant==="international",closeBonus=getClosureBonusValue(item.rulesVariant),closureCheck=item.closed?validateClosureRequirements({rulesVariant:item.rulesVariant,pozzettoTaken:!item.missedPozzetto,puliti:item.puliti,semipuliti:item.semipuliti,sporchi:item.sporchi}):{ok:!0,reason:""};return`
  <div class="calc-team-panel" data-is-pair="${item.isPair?"1":"0"}">
    <div class="calc-panel-header" style="flex-wrap:wrap; gap:6px;">
      <div>
        ${item.formationBadge?`<div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--gold); margin-bottom:2px;">${escapeHtml(item.formationBadge)}</div>`:""}
        <strong style="font-size:1.03rem;">${escapeHtml(item.entryName)}</strong>
      </div>
      <span class="club-badge badge-gold num" data-panel-total-badge="${idx}" style="font-size:0.86rem;">
        ${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} (${formatSignedPoints(perCapita)} a testa)`:`Totale: ${formatSignedPoints(calc.totalPoints)}`}
      </span>
    </div>

    <!-- Chiusura (+100 Normali / +200 Internazionali) -->
    <div class="calc-row" style="flex-wrap:wrap;">
      <div class="calc-row-info">
        <span class="calc-row-title">Chiusura</span>
        <span class="calc-row-sub num">+${closeBonus} pt (${isIntl?"richiede 1 Pulito + 1 Sporco":"esclusiva"})</span>
      </div>
      <button type="button" class="toggle-chip num ${item.closed?"is-on-gold":""}" data-action="sk-calc-toggle-close" data-idx="${idx}">
        ${item.closed?`${icon("check",16)} +${closeBonus}`:"No"}
      </button>
      ${item.closed&&!closureCheck.ok?`<div class="closure-req-warning">${escapeHtml(closureCheck.reason)}</div>`:""}
    </div>

    <!-- Pozzetto non preso (-100) -->
    <div class="calc-row">
      <div class="calc-row-info">
        <span class="calc-row-title">Pozzetto non preso</span>
        <span class="calc-row-sub num">Penalità -100 pt</span>
      </div>
      <button type="button" class="toggle-chip num ${item.missedPozzetto?"is-on-danger":""}" data-action="sk-calc-toggle-pozzetto" data-idx="${idx}">
        ${item.missedPozzetto?"-100 pt":"Preso"}
      </button>
    </div>

    <!-- Burraco Pulito (+200) -->
    <div class="calc-row">
      <div class="calc-row-info">
        <span class="calc-row-title">Burraco Pulito</span>
        <span class="calc-row-sub num">+200 pt (7+ senza matte)</span>
      </div>
      <div class="stepper">
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="puliti" data-delta="-1" aria-label="Meno">${icon("minus",17)}</button>
        <span class="stepper-val num">${item.puliti}</span>
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="puliti" data-delta="1" aria-label="Più">${icon("plus",17)}</button>
      </div>
    </div>

    <!-- Burraco Semipulito (+150) -->
    <div class="calc-row">
      <div class="calc-row-info">
        <span class="calc-row-title">Burraco Semipulito</span>
        <span class="calc-row-sub num">+150 pt (8+ con 7 naturali)</span>
      </div>
      <div class="stepper">
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="semipuliti" data-delta="-1" aria-label="Meno">${icon("minus",17)}</button>
        <span class="stepper-val num">${item.semipuliti}</span>
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="semipuliti" data-delta="1" aria-label="Più">${icon("plus",17)}</button>
      </div>
    </div>

    <!-- Burraco Sporco (+100) -->
    <div class="calc-row">
      <div class="calc-row-info">
        <span class="calc-row-title">Burraco Sporco</span>
        <span class="calc-row-sub num">+100 pt (7+ con matta)</span>
      </div>
      <div class="stepper">
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="sporchi" data-delta="-1" aria-label="Meno">${icon("minus",17)}</button>
        <span class="stepper-val num">${item.sporchi}</span>
        <button type="button" class="stepper-btn" data-action="sk-calc-step" data-idx="${idx}" data-field="sporchi" data-delta="1" aria-label="Più">${icon("plus",17)}</button>
      </div>
    </div>

    <!-- Punti Carte in Tavola (+) -->
    <div class="calc-row" style="flex-wrap:wrap;">
      <div class="calc-row-info">
        <span class="calc-row-title">Carte in tavola (+)</span>
        <span class="calc-row-sub">Somma punti calati</span>
      </div>
      <div class="points-input-wrap">
        <button type="button" class="icon-btn ${item.openTapCalc==="table"?"is-gold":""}" data-action="sk-toggle-tap-calc" data-idx="${idx}" data-target="table" title="Calcola toccando le carte">
          ${icon("calculator",17)}
        </button>
        <input type="number" inputmode="numeric" min="0" step="5" placeholder="0" class="num-input num" data-sk-pts-input="${idx}.tablePoints" value="${item.tablePoints>0?item.tablePoints:""}" />
      </div>
      ${item.openTapCalc==="table"?renderMiniTapCalculator(idx,"table",item.tapCounts.table):""}
    </div>

    <!-- Punti Carte Rimaste in Mano (-) -->
    <div class="calc-row" style="flex-wrap:wrap;">
      <div class="calc-row-info">
        <span class="calc-row-title">Carte in mano (−)</span>
        <span class="calc-row-sub">Sottratti in automatico</span>
      </div>
      <div class="points-input-wrap">
        <button type="button" class="icon-btn ${item.openTapCalc==="hand"?"is-gold":""}" data-action="sk-toggle-tap-calc" data-idx="${idx}" data-target="hand" title="Calcola toccando le carte">
          ${icon("calculator",17)}
        </button>
        <input type="number" inputmode="numeric" min="0" step="5" placeholder="0" class="num-input num" data-sk-pts-input="${idx}.handPoints" value="${item.handPoints>0?item.handPoints:""}" />
      </div>
      ${item.openTapCalc==="hand"?renderMiniTapCalculator(idx,"hand",item.tapCounts.hand):""}
    </div>

    <!-- Live Formula Summary -->
    <div class="live-formula-bar num" data-live-formula="${idx}">
      <span>Base (${formatSignedPoints(calc.basePoints)}) + Punti (+${calc.tablePoints} − ${calc.handPoints} = ${formatSignedPoints(calc.netCardPoints)})</span>
      <strong>${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} • A testa: ${formatSignedPoints(perCapita)}`:`Totale Smazzata: ${formatSignedPoints(calc.totalPoints)}`}</strong>
    </div>
  </div>`}function renderSmazzataCalculatorModal(form){if(!form)return"";let colsClass=form.items.length===3?"cols-3":"cols-2",isFast=form.entryMode!=="detailed",isIntl=form.rulesVariant==="international";return`
  <div class="modal-backdrop" data-action="sk-close-modal-backdrop">
    <div class="modal-sheet is-wide is-roomy ${isIntl?"is-intl-surface":""}" id="sk-hand-modal-sheet" role="dialog" aria-modal="true">
      <div class="modal-header" style="flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <h2 class="modal-title num">
            ${icon("calculator",21)}
            ${form.editingHandId?`Modifica Mano #${form.handNumber}`:`Smazzata #${form.handNumber}`}
          </h2>
          <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}">
            ${isIntl?"Internazionali (+200)":"Normali (+100)"}
          </span>
        </div>
        <div style="display:flex; align-items:center; gap:8px; margin-left:auto;">
          <div class="entry-mode-switch" role="tablist" aria-label="Stile inserimento punti">
            <button
              type="button"
              class="entry-mode-btn ${isFast?"is-active":""}"
              data-action="sk-set-entry-mode"
              data-entry-mode="fast"
            >
              Rapido (Base + Carte)
            </button>
            <button
              type="button"
              class="entry-mode-btn ${isFast?"":"is-active"}"
              data-action="sk-set-entry-mode"
              data-entry-mode="detailed"
            >
              Dettagliato
            </button>
          </div>
          <button type="button" class="icon-btn" data-action="sk-cancel-hand-modal" aria-label="Chiudi">
            ${icon("close",20)}
          </button>
        </div>
      </div>

      ${renderThreePlayerFormationSelector(form)}
      ${renderFivePlayerFormationSelector(form)}

      <div class="calc-grid ${colsClass}">
        ${form.items.map((item,idx)=>isFast?renderFastItemPanel(item,idx):renderDetailedItemPanel(item,idx)).join("")}
      </div>

      <div style="display:flex; gap:10px; justify-content:flex-end; margin-top:18px; flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" data-action="sk-cancel-hand-modal">Annulla</button>
        <button type="button" class="btn btn-gold" style="min-width:210px;" data-action="sk-save-hand">
          ${icon("check",19)} ${form.editingHandId?"Salva Modifiche":"Conferma Smazzata"}
        </button>
      </div>
    </div>
  </div>`}function renderMiniTapCalculator(entryIdx,target,counts){let sum=calculateCardTapSum(counts);return`
  <div class="mini-calc-box" style="width:100%;">
    <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.8rem; font-weight:700;">
      <span>Calcola dalle carte (${target==="table"?"In tavola":"In mano"}): <strong class="num" style="color:var(--gold);">${sum} pt</strong></span>
      <button type="button" class="name-chip" style="min-height:30px; padding:2px 10px;" data-action="sk-reset-tap-calc" data-idx="${entryIdx}" data-target="${target}">Azzera</button>
    </div>
    <div class="mini-calc-grid">
      ${[{key:"jolly",label:"Jolly",pts:30},{key:"pinelle",label:"Pinelle (2)",pts:20},{key:"assi",label:"Assi (A)",pts:15},{key:"figure",label:"K – 8",pts:10},{key:"basse",label:"7 – 3",pts:5}].map(t=>`
        <div class="mini-calc-item num">
          <div>
            <div style="font-weight:700; font-size:0.82rem;">${t.label}</div>
            <div style="font-size:0.7rem; color:var(--text-muted);">${t.pts} pt</div>
          </div>
          <div style="display:flex; align-items:center; gap:4px;">
            <button type="button" class="stepper-btn" style="width:34px; height:34px;" data-action="sk-tap-card" data-idx="${entryIdx}" data-target="${target}" data-tier="${t.key}" data-delta="-1">${icon("minus",14)}</button>
            <strong style="min-width:20px; text-align:center; font-size:0.9rem;">${counts[t.key]||0}</strong>
            <button type="button" class="stepper-btn" style="width:34px; height:34px;" data-action="sk-tap-card" data-idx="${entryIdx}" data-target="${target}" data-tier="${t.key}" data-delta="1">${icon("plus",14)}</button>
          </div>
        </div>`).join("")}
    </div>
  </div>`}function classifyCombinationBurraco(totalCards,wildCount){if(totalCards<7)return{burracoType:null,burracoBonus:0};if(wildCount===0)return{burracoType:"pulito",burracoBonus:200};let naturalCount=totalCards-wildCount;return totalCards>=8&&naturalCount>=7?{burracoType:"semipulito",burracoBonus:150}:{burracoType:"sporco",burracoBonus:100}}function classifySequenceBurraco(orderedEntries,wildCount){let totalCards=orderedEntries.length;if(totalCards<7)return{burracoType:null,burracoBonus:0,maxConsecutiveNaturals:0};let maxRun=0,currentRun=0;for(let entry of orderedEntries)entry.role==="natural"?(currentRun+=1,currentRun>maxRun&&(maxRun=currentRun)):currentRun=0;return wildCount===0?{burracoType:"pulito",burracoBonus:200,maxConsecutiveNaturals:maxRun}:totalCards>=8&&maxRun>=7?{burracoType:"semipulito",burracoBonus:150,maxConsecutiveNaturals:maxRun}:{burracoType:"sporco",burracoBonus:100,maxConsecutiveNaturals:maxRun}}function solveCombination(cards){if(!Array.isArray(cards)||cards.length<3)return null;let naturals=[],wilds=[];for(let card of cards)card.isJolly||card.rank===2?wilds.push(card):naturals.push(card);if(wilds.length>1||naturals.length<2)return null;let targetRank=naturals[0].rank;if(targetRank===2||targetRank===0)return null;for(let i=1;i<naturals.length;i++)if(naturals[i].rank!==targetRank)return null;let entries=[...[...naturals].sort((a,b)=>{let sDiff=SUIT_INFO[a.suit].order-SUIT_INFO[b.suit].order;return sDiff!==0?sDiff:a.id.localeCompare(b.id)}).map(card=>({card,role:"natural",slot:targetRank})),...wilds.map(card=>({card,role:"wild",slot:targetRank}))],orderedCards=entries.map(e=>e.card),{burracoType,burracoBonus}=classifyCombinationBurraco(entries.length,wilds.length);return{valid:!0,type:"combination",targetRank,suit:null,cards:orderedCards,entries,wildCount:wilds.length,hasNaturalPinella:!1,burracoType,burracoBonus,cardPoints:sumCardsPoints(orderedCards),wildEnd:null,canFlipWildEnd:!1}}function solveSequenceForSuit(cards,suit,preferredWildEnd="high"){let aces=[],midNaturals=[],sameSuitTwos=[],mandatoryWilds=[];for(let card of cards)if(card.isJolly)mandatoryWilds.push(card);else if(card.rank===2)card.suit===suit?sameSuitTwos.push(card):mandatoryWilds.push(card);else{if(card.suit!==suit)return[];card.rank===1?aces.push(card):midNaturals.push(card)}if(mandatoryWilds.length>1)return[];if(aces.length>2)return[];if(sameSuitTwos.length>2)return[];let midMap=new Map;for(let c of midNaturals){if(midMap.has(c.rank))return[];midMap.set(c.rank,c)}let twoAssignments=[];sameSuitTwos.length===0?twoAssignments.push({naturalTwo:null,extraWilds:[]}):sameSuitTwos.length===1?(twoAssignments.push({naturalTwo:sameSuitTwos[0],extraWilds:[]}),mandatoryWilds.length===0&&twoAssignments.push({naturalTwo:null,extraWilds:[sameSuitTwos[0]]})):sameSuitTwos.length===2&&mandatoryWilds.length===0&&twoAssignments.push({naturalTwo:sameSuitTwos[0],extraWilds:[sameSuitTwos[1]]});let aceAssignments=[];aces.length===0?aceAssignments=[[]]:aces.length===1?aceAssignments=[[{card:aces[0],slot:1}],[{card:aces[0],slot:14}]]:aceAssignments=[[{card:aces[0],slot:1},{card:aces[1],slot:14}]];let candidates=[];for(let twoOpt of twoAssignments){let wilds=[...mandatoryWilds,...twoOpt.extraWilds];if(wilds.length>1)continue;let wildCard=wilds[0]||null;for(let aceOpt of aceAssignments){let slotMap=new Map(midMap);twoOpt.naturalTwo&&slotMap.set(2,twoOpt.naturalTwo);for(let a of aceOpt)slotMap.set(a.slot,a.card);let naturalSlots=[...slotMap.keys()].sort((a,b)=>a-b),k=naturalSlots.length;if(k<2)continue;let totalCards=k+(wildCard?1:0);if(totalCards<3||totalCards>14)continue;let minSlot=naturalSlots[0],maxSlot=naturalSlots[k-1],gaps=maxSlot-minSlot+1-k,pushCandidate=(startSlot,endSlot,wildSlot,wildEnd,canFlipWildEnd)=>{if(wildCard&&wildSlot===2&&!wildCard.isJolly&&wildCard.rank===2&&wildCard.suit===suit)return;let entries=[];for(let s=startSlot;s<=endSlot;s++)if(wildCard&&s===wildSlot)entries.push({card:wildCard,role:"wild",slot:s});else{let nc=slotMap.get(s);entries.push({card:nc,role:"natural",slot:s,isNaturalPinella:s===2&&nc.rank===2})}let wildCount=wildCard?1:0,{burracoType,burracoBonus,maxConsecutiveNaturals}=classifySequenceBurraco(entries,wildCount),orderedCards=entries.map(e=>e.card);candidates.push({valid:!0,type:"sequence",suit,targetRank:null,startSlot,endSlot,cards:orderedCards,entries,wildCount,hasNaturalPinella:!!twoOpt.naturalTwo,burracoType,burracoBonus,maxConsecutiveNaturals,cardPoints:sumCardsPoints(orderedCards),wildEnd,canFlipWildEnd})};if(!wildCard)gaps===0&&pushCandidate(minSlot,maxSlot,null,null,!1);else if(gaps===1){let missingSlot=-1;for(let s=minSlot;s<=maxSlot;s++)if(!slotMap.has(s)){missingSlot=s;break}missingSlot!==-1&&pushCandidate(minSlot,maxSlot,missingSlot,"internal",!1)}else if(gaps===0){let canHigh=maxSlot+1<=14&&!(maxSlot+1===2&&!wildCard.isJolly&&wildCard.rank===2&&wildCard.suit===suit),canLow=minSlot-1>=1&&!(minSlot-1===2&&!wildCard.isJolly&&wildCard.rank===2&&wildCard.suit===suit),bothEnds=canHigh&&canLow;canHigh&&pushCandidate(minSlot,maxSlot+1,maxSlot+1,"high",bothEnds),canLow&&pushCandidate(minSlot-1,maxSlot,minSlot-1,"low",bothEnds)}}}return candidates.sort((a,b)=>{if(a.wildCount!==b.wildCount)return a.wildCount-b.wildCount;if(a.burracoBonus!==b.burracoBonus)return b.burracoBonus-a.burracoBonus;if(a.maxConsecutiveNaturals!==b.maxConsecutiveNaturals)return b.maxConsecutiveNaturals-a.maxConsecutiveNaturals;if(a.wildEnd!==b.wildEnd){if(a.wildEnd===preferredWildEnd)return-1;if(b.wildEnd===preferredWildEnd)return 1}return b.startSlot-a.startSlot}),candidates}function solveSequence(cards,options={}){if(!Array.isArray(cards)||cards.length<3||cards.length>14)return null;let{forcedSuit=null,preferredWildEnd="high"}=options,suitsToTry=[];if(forcedSuit)suitsToTry=[forcedSuit];else{let fixedSuits=new Set,twoSuits=new Set;for(let c of cards)!c.isJolly&&c.rank!==2?fixedSuits.add(c.suit):!c.isJolly&&c.rank===2&&twoSuits.add(c.suit);if(fixedSuits.size>1)return null;if(fixedSuits.size===1)suitsToTry=[[...fixedSuits][0]];else return null}for(let s of suitsToTry){let candidates=solveSequenceForSuit(cards,s,preferredWildEnd);if(candidates.length>0)return candidates[0]}return null}function validateMeld(cards,options={}){if(!Array.isArray(cards)||cards.length<3)return null;let seen=new Set;for(let c of cards){if(!c||seen.has(c.id))return null;seen.add(c.id)}if(options.forcedType==="combination"){let comb2=solveCombination(cards);return comb2&&(!options.forcedRank||comb2.targetRank===options.forcedRank)?comb2:null}if(options.forcedType==="sequence")return solveSequence(cards,options);let seq=solveSequence(cards,options);if(seq)return seq;let comb=solveCombination(cards);return comb||null}function tryAttachToMeld(existingMeld,cardsToAttach,options={}){if(!existingMeld||!Array.isArray(cardsToAttach)||cardsToAttach.length===0)return null;let combined=[...existingMeld.cards,...cardsToAttach],solved=validateMeld(combined,{forcedType:existingMeld.type,forcedSuit:existingMeld.suit,forcedRank:existingMeld.targetRank,preferredWildEnd:options.preferredWildEnd||existingMeld.wildEnd||"high"});return solved?{...solved,id:existingMeld.id}:null}function flipMeldWildEnd(existingMeld){if(!existingMeld||existingMeld.type!=="sequence"||!existingMeld.canFlipWildEnd)return existingMeld;let nextEnd=existingMeld.wildEnd==="high"?"low":"high",solved=validateMeld(existingMeld.cards,{forcedType:"sequence",forcedSuit:existingMeld.suit,preferredWildEnd:nextEnd});return solved?{...solved,id:existingMeld.id}:existingMeld}function cloneStateSubset(obj){return JSON.parse(JSON.stringify(obj))}function cleanActorName(name){return String(name??"").replace(/\s*\((?:IA|Compagn[oa])\)\s*/gi,"").trim()}function isDynamicSoloMode(match){return match.mode==="5p"||match.mode==="3p"&&!isInternationalRules(match.rulesVariant)}function pushActionLog(match,seat,text,kind="info"){Array.isArray(match.actionLog)||(match.actionLog=[]);let player=seat!=null?match.players?.[seat]:null,humanTeamIdx=match.players?.[0]?.teamIndex??0,isHuman=seat===0,dynamicInitial=match.mode==="5p"&&match.fivePlayerPhase==="initial"||match.mode==="3p"&&!isInternationalRules(match.rulesVariant)&&match.threePlayerPhase==="initial",isAlly=!isHuman&&player&&player.teamIndex===humanTeamIdx&&!dynamicInitial;match.actionLog.push({id:`${match.handNumber}_${Date.now()}_${match.actionLog.length}`,seat:seat??-1,actor:player?cleanActorName(player.name):"Tavolo",role:isHuman?"us":isAlly?"ally":player?"opp":"sys",kind,text}),match.actionLog.length>24&&match.actionLog.splice(0,match.actionLog.length-24)}var cardMatchSeq=1;function isInternationalRules(rulesVariant){return rulesVariant==="international"}function createNewCardMatch(config={}){let rulesVariant=isInternationalRules(config.rulesVariant)?"international":"classic",mode=config.mode==="6p"?"6p":config.mode==="5p"?"5p":config.mode==="3p"?"3p":config.mode==="2v2"?"2v2":"1v1",defaultTarget=rulesVariant==="international"?3005:2005,targetScore=Number(config.targetScore)||defaultTarget,difficulty=config.difficulty==="esperto"?"esperto":"normale",playerName=(config.playerName||"Tu").trim()||"Tu",players=[],teams=[];if(mode==="1v1")players=[{seat:0,name:playerName,isHuman:!0,teamIndex:0,totalScore:0,hand:[]},{seat:1,name:"Sofia (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]}],teams=[{index:0,name:playerName,memberSeats:[0],isPair:!1,totalScore:0,pozzettoTaken:!1,melds:[]},{index:1,name:"Sofia (IA)",memberSeats:[1],isPair:!1,totalScore:0,pozzettoTaken:!1,melds:[]}];else if(mode==="3p")players=[{seat:0,name:playerName,isHuman:!0,teamIndex:0,totalScore:0,hand:[]},{seat:1,name:"Sofia (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]},{seat:2,name:"Lorenzo (IA)",isHuman:!1,teamIndex:2,totalScore:0,hand:[]}],teams=players.map(p=>({index:p.seat,name:p.name,shortLabel:cleanActorName(p.name),memberSeats:[p.seat],isPair:!1,roleTag:rulesVariant==="international"?"solo":"initial",totalScore:0,pozzettoTaken:!1,melds:[]}));else if(mode==="2v2")players=[{seat:0,name:playerName,isHuman:!0,teamIndex:0,totalScore:0,hand:[]},{seat:1,name:"Lorenzo (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]},{seat:2,name:"Giulia (Compagna)",isHuman:!1,teamIndex:0,totalScore:0,hand:[]},{seat:3,name:"Matteo (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]}],teams=[{index:0,name:`${playerName} & Giulia`,memberSeats:[0,2],isPair:!0,totalScore:0,pozzettoTaken:!1,melds:[]},{index:1,name:"Lorenzo & Matteo",memberSeats:[1,3],isPair:!0,totalScore:0,pozzettoTaken:!1,melds:[]}];else if(mode==="6p"){players=[{seat:0,name:playerName,isHuman:!0,teamIndex:0,totalScore:0,hand:[]},{seat:1,name:"Sofia (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]},{seat:2,name:"Lorenzo (IA)",isHuman:!1,teamIndex:2,totalScore:0,hand:[]},{seat:3,name:"Giulia (Compagna)",isHuman:!1,teamIndex:0,totalScore:0,hand:[]},{seat:4,name:"Matteo (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]},{seat:5,name:"Elena (IA)",isHuman:!1,teamIndex:2,totalScore:0,hand:[]}];let pairs=computeSixPlayerPairs();teams=[{index:0,name:`${playerName} & Giulia`,shortLabel:"Coppia 1 (1-4)",seatsLabel:pairs[0].seatsLabel,memberSeats:pairs[0].memberSeats,isPair:!0,totalScore:0,pozzettoTaken:!1,melds:[]},{index:1,name:"Sofia & Matteo",shortLabel:"Coppia 2 (2-5)",seatsLabel:pairs[1].seatsLabel,memberSeats:pairs[1].memberSeats,isPair:!0,totalScore:0,pozzettoTaken:!1,melds:[]},{index:2,name:"Lorenzo & Elena",shortLabel:"Coppia 3 (3-6)",seatsLabel:pairs[2].seatsLabel,memberSeats:pairs[2].memberSeats,isPair:!0,totalScore:0,pozzettoTaken:!1,melds:[]}]}else players=[{seat:0,name:playerName,isHuman:!0,teamIndex:0,totalScore:0,hand:[]},{seat:1,name:"Sofia (IA)",isHuman:!1,teamIndex:1,totalScore:0,hand:[]},{seat:2,name:"Lorenzo (IA)",isHuman:!1,teamIndex:2,totalScore:0,hand:[]},{seat:3,name:"Giulia (IA)",isHuman:!1,teamIndex:3,totalScore:0,hand:[]},{seat:4,name:"Matteo (IA)",isHuman:!1,teamIndex:4,totalScore:0,hand:[]}],teams=players.map(p=>({index:p.seat,name:p.name,memberSeats:[p.seat],isPair:!1,roleTag:"initial",totalScore:0,pozzettoTaken:!1,melds:[]}));let is3pClassic=mode==="3p"&&rulesVariant!=="international",match={id:`match_${Date.now()}_${cardMatchSeq++}`,createdAt:Date.now(),mode,rulesVariant,targetScore,difficulty,handNumber:0,dealerSeat:players.length-1,currentTurnSeat:0,turnPhase:"draw",threePlayerPhase:is3pClassic?"initial":null,threePlayerSoloSeat:null,fivePlayerPhase:mode==="5p"?"initial":null,fivePlayerSoloSeat:null,players,teams,deck:[],discardPile:[],pozzetti:[],meldSeq:1,handSortMode:"suit",forbiddenDiscardCardId:null,recentHumanCardIds:[],drewThirdToLastCard:!1,turnSnapshot:null,canUndoTurnMelds:!1,lastActionText:"",actionLog:[],lastHandSummary:null,handHistory:[],winnerTeamIndex:null,winnerSeat:null};return startNextHand(match,config.rng),match}function startNextHand(match,rng=Math.random){if(match.turnPhase==="match_over")return match;match.handNumber+=1,match.dealerSeat=(match.dealerSeat+1)%match.players.length,match.handNumber===1&&(match.dealerSeat=match.players.length-1),match.currentTurnSeat=(match.dealerSeat+1)%match.players.length;let is5p=match.mode==="5p",is6p=match.mode==="6p",is3p=match.mode==="3p",isIntl=isInternationalRules(match.rulesVariant),is3pClassic=is3p&&!isIntl,fullDeck=shuffleCards(createBurracoDeck(is5p||is6p?3:2),rng),cursor=0;for(let p of match.players){let rawHand=fullDeck.slice(cursor,cursor+11);cursor+=11,p.hand=p.isHuman?match.handSortMode==="rank"?sortHandByRank(rawHand):sortHandBySuit(rawHand):sortHandBySuit(rawHand)}if(is5p){let p11B=fullDeck.slice(cursor,cursor+11);cursor+=11;let p11A=fullDeck.slice(cursor,cursor+11);cursor+=11;let p18=fullDeck.slice(cursor,cursor+18);cursor+=18,match.pozzetti=[p11B,p11A,p18],match.fivePlayerPhase="initial",match.fivePlayerSoloSeat=null,match.teams=match.players.map(p=>(p.teamIndex=p.seat,{index:p.seat,name:p.name,memberSeats:[p.seat],isPair:!1,roleTag:"initial",totalScore:p.totalScore,pozzettoTaken:!1,melds:[]}))}else if(is3pClassic){let p11=fullDeck.slice(cursor,cursor+11);cursor+=11;let p18=fullDeck.slice(cursor,cursor+18);cursor+=18,match.pozzetti=[p11,p18],match.threePlayerPhase="initial",match.threePlayerSoloSeat=null,match.teams=match.players.map(p=>(p.teamIndex=p.seat,{index:p.seat,name:p.name,shortLabel:cleanActorName(p.name),memberSeats:[p.seat],isPair:!1,roleTag:"initial",totalScore:p.totalScore,pozzettoTaken:!1,melds:[]}))}else if(is3p&&isIntl||is6p){match.pozzetti=[fullDeck.slice(cursor,cursor+11),fullDeck.slice(cursor+11,cursor+22),fullDeck.slice(cursor+22,cursor+33)],cursor+=33;for(let t of match.teams)t.pozzettoTaken=!1,t.melds=[]}else{match.pozzetti=[fullDeck.slice(cursor,cursor+11),fullDeck.slice(cursor+11,cursor+22)],cursor+=22;for(let t of match.teams)t.pozzettoTaken=!1,t.melds=[]}match.discardPile=[fullDeck[cursor]],cursor+=1,match.deck=fullDeck.slice(cursor),match.turnPhase="draw",match.forbiddenDiscardCardId=null,match.recentHumanCardIds=[],match.drewThirdToLastCard=!1,match.turnSnapshot=null,match.canUndoTurnMelds=!1,match.lastHandSummary=null,match.actionLog=[];let firstPlayer=match.players[match.currentTurnSeat];return match.lastActionText=is6p?`Smazzata ${match.handNumber} (6 Giocatori • 3 Coppie incrociate 1-4 · 2-5 · 3-6). Tocca a ${firstPlayer.name}.`:is5p?`Smazzata ${match.handNumber} (5 Giocatori • 3 Mazzi): chi finisce per primo prende il Pozzetto da 18! Tocca a ${firstPlayer.name}.`:is3p&&isIntl?`Smazzata ${match.handNumber} (3 Giocatori Internazionali • 3 Pozzetti da 11): tutti contro tutti! Tocca a ${firstPlayer.name}.`:is3pClassic?`Smazzata ${match.handNumber} (3 Giocatori • Pozzi 18 + 11): chi finisce per primo prende il Pozzetto da 18! Tocca a ${firstPlayer.name}.`:`Smazzata ${match.handNumber} iniziata. Tocca a ${firstPlayer.name}.`,pushActionLog(match,null,`Inizia Smazzata #${match.handNumber} · tocca a ${cleanActorName(firstPlayer.name)}`,"sys"),match}function sortHumanHand(match,mode="suit"){match.handSortMode=mode==="rank"?"rank":"suit";let human=match.players.find(p=>p.isHuman);return human&&(human.hand=mode==="rank"?sortHandByRank(human.hand):sortHandBySuit(human.hand)),match}function saveTurnSnapshot(match,seat){let player=match.players[seat],team=match.teams[player.teamIndex];match.turnSnapshot=cloneStateSubset({hand:player.hand,teamMelds:team.melds,meldSeq:match.meldSeq,recentHumanCardIds:match.recentHumanCardIds||[]}),match.canUndoTurnMelds=!1}function undoTurnMelds(match,seat=match.currentTurnSeat){if(match.turnPhase!=="play"||match.currentTurnSeat!==seat||!match.turnSnapshot||!match.canUndoTurnMelds)return{ok:!1,reason:"Nessuna giocata del turno da annullare."};let player=match.players[seat],team=match.teams[player.teamIndex];return player.hand=cloneStateSubset(match.turnSnapshot.hand),team.melds=cloneStateSubset(match.turnSnapshot.teamMelds),match.meldSeq=match.turnSnapshot.meldSeq,player.isHuman&&Array.isArray(match.turnSnapshot.recentHumanCardIds)&&(match.recentHumanCardIds=cloneStateSubset(match.turnSnapshot.recentHumanCardIds)),match.canUndoTurnMelds=!1,match.lastActionText=`${player.name} ha annullato le calate del turno.`,{ok:!0}}function formThreePlayerDynamicTeams(match,soloSeat,pozzetto18Cards){let{pair}=computeThreePlayerPairing(soloSeat),oldTeamsBySeat=new Map;for(let t of match.teams)t.memberSeats&&t.memberSeats.length===1&&oldTeamsBySeat.set(t.memberSeats[0],t);let soloPlayer=match.players[soloSeat],p0=match.players[pair[0]],p1=match.players[pair[1]];soloPlayer.hand=soloPlayer.isHuman?match.handSortMode==="rank"?sortHandByRank(pozzetto18Cards):sortHandBySuit(pozzetto18Cards):sortHandBySuit(pozzetto18Cards),soloPlayer.isHuman&&(match.recentHumanCardIds=[]);let soloMelds=oldTeamsBySeat.get(soloSeat)?.melds||[],pairMelds=[...oldTeamsBySeat.get(pair[0])?.melds||[],...oldTeamsBySeat.get(pair[1])?.melds||[]],newTeams=[{index:0,name:`${soloPlayer.name} (Singolo)`,shortLabel:"SINGOLO (18)",memberSeats:[soloSeat],isPair:!1,roleTag:"solo",totalScore:soloPlayer.totalScore,pozzettoTaken:!0,melds:soloMelds},{index:1,name:`${p0.name} & ${p1.name}`,shortLabel:"COPPIA (11)",memberSeats:[pair[0],pair[1]],isPair:!0,roleTag:"pairA",totalScore:Math.round((p0.totalScore+p1.totalScore)/2),pozzettoTaken:!1,melds:pairMelds}];return soloPlayer.teamIndex=0,p0.teamIndex=1,p1.teamIndex=1,match.teams=newTeams,match.threePlayerPhase="formed",match.threePlayerSoloSeat=soloSeat,{soloName:soloPlayer.name,pairName:`${p0.name} & ${p1.name}`}}function formFivePlayerDynamicTeams(match,soloSeat,pozzetto18Cards){let{pairA,pairB}=computeFivePlayerPairings(soloSeat,"crossed"),oldTeamsBySeat=new Map;for(let t of match.teams)t.memberSeats&&t.memberSeats.length===1&&oldTeamsBySeat.set(t.memberSeats[0],t);let soloPlayer=match.players[soloSeat],pA0=match.players[pairA[0]],pA1=match.players[pairA[1]],pB0=match.players[pairB[0]],pB1=match.players[pairB[1]];soloPlayer.hand=soloPlayer.isHuman?match.handSortMode==="rank"?sortHandByRank(pozzetto18Cards):sortHandBySuit(pozzetto18Cards):sortHandBySuit(pozzetto18Cards),soloPlayer.isHuman&&(match.recentHumanCardIds=[]);let soloMelds=oldTeamsBySeat.get(soloSeat)?.melds||[],pairAMelds=[...oldTeamsBySeat.get(pairA[0])?.melds||[],...oldTeamsBySeat.get(pairA[1])?.melds||[]],pairBMelds=[...oldTeamsBySeat.get(pairB[0])?.melds||[],...oldTeamsBySeat.get(pairB[1])?.melds||[]],newTeams=[{index:0,name:`${soloPlayer.name} (Singolo)`,shortLabel:"SINGOLO (18)",memberSeats:[soloSeat],isPair:!1,roleTag:"solo",totalScore:soloPlayer.totalScore,pozzettoTaken:!0,melds:soloMelds},{index:1,name:`${pA0.name} & ${pA1.name}`,shortLabel:"COPPIA A",memberSeats:[pairA[0],pairA[1]],isPair:!0,roleTag:"pairA",totalScore:Math.round((pA0.totalScore+pA1.totalScore)/2),pozzettoTaken:!1,melds:pairAMelds},{index:2,name:`${pB0.name} & ${pB1.name}`,shortLabel:"COPPIA B",memberSeats:[pairB[0],pairB[1]],isPair:!0,roleTag:"pairB",totalScore:Math.round((pB0.totalScore+pB1.totalScore)/2),pozzettoTaken:!1,melds:pairBMelds}];return soloPlayer.teamIndex=0,pA0.teamIndex=1,pA1.teamIndex=1,pB0.teamIndex=2,pB1.teamIndex=2,match.teams=newTeams,match.fivePlayerPhase="formed",match.fivePlayerSoloSeat=soloSeat,{soloName:soloPlayer.name,pairAName:`${pA0.name} & ${pA1.name}`,pairBName:`${pB0.name} & ${pB1.name}`}}function drawFromDeck(match,seat=match.currentTurnSeat){if(match.turnPhase!=="draw"||match.currentTurnSeat!==seat)return{ok:!1,reason:"Non sei nella fase di pesca."};if(match.deck.length<=2)return finishHandWithoutClosure(match,"Ultime 2 carte nel tallone: smazzata conclusa senza chiusura."),{ok:!0,handEnded:!0};let card=match.deck.pop(),player=match.players[seat];return player.hand.push(card),player.isHuman&&(player.hand=match.handSortMode==="rank"?sortHandByRank(player.hand):sortHandBySuit(player.hand),match.recentHumanCardIds=[card.id]),match.turnPhase="play",match.forbiddenDiscardCardId=null,match.drewThirdToLastCard=match.deck.length<=2,saveTurnSnapshot(match,seat),match.lastActionText=`${player.name} ha pescato dal mazzo.`,pushActionLog(match,seat,"Pesca 1 carta dal mazzo","draw"),{ok:!0,drawnCards:[card]}}function drawFromDiscard(match,seat=match.currentTurnSeat){if(match.turnPhase!=="draw"||match.currentTurnSeat!==seat)return{ok:!1,reason:"Non sei nella fase di pesca."};if(match.discardPile.length===0)return{ok:!1,reason:"Il monte degli scarti è vuoto."};let pickedCards=[...match.discardPile],singleCardId=pickedCards.length===1?pickedCards[0].id:null;match.discardPile=[];let player=match.players[seat];return player.hand.push(...pickedCards),player.isHuman&&(player.hand=match.handSortMode==="rank"?sortHandByRank(player.hand):sortHandBySuit(player.hand),match.recentHumanCardIds=pickedCards.map(c=>c.id)),match.turnPhase="play",match.forbiddenDiscardCardId=singleCardId,match.drewThirdToLastCard=!1,saveTurnSnapshot(match,seat),match.lastActionText=`${player.name} ha raccolto gli scarti (${pickedCards.length} ${pickedCards.length===1?"carta":"carte"}).`,pushActionLog(match,seat,`Raccoglie gli scarti (${pickedCards.length} ${pickedCards.length===1?"carta":"carte"})`,"pick"),{ok:!0,drawnCards:pickedCards}}function getTeamBurracoCounts(melds=[]){let puliti=0,semipuliti=0,sporchi=0;for(let m of melds)m.burracoType==="pulito"?puliti+=1:m.burracoType==="semipulito"?semipuliti+=1:m.burracoType==="sporco"&&(sporchi+=1);return{puliti,semipuliti,sporchi,total:puliti+semipuliti+sporchi}}function getMeldsClosureValidation(melds=[],rulesVariant="classic",pozzettoTaken=!0){let{puliti,semipuliti,sporchi}=getTeamBurracoCounts(melds);return validateClosureRequirements({rulesVariant:isInternationalRules(rulesVariant)?"international":"classic",pozzettoTaken,puliti,semipuliti,sporchi})}function meldsMeetClosureRequirement(melds=[],rulesVariant="classic"){return getMeldsClosureValidation(melds,rulesVariant,!0).ok}function teamMeetsClosureRequirement(match,team){return team?meldsMeetClosureRequirement(team.melds||[],match?.rulesVariant||"classic"):!1}function checkPostPlayHandSafety(match,seat,usedIdSet,updatedTeamMelds){let player=match.players[seat],team=match.teams[player.teamIndex],remaining=player.hand.filter(c=>!usedIdSet.has(c.id));if(!team.pozzettoTaken)return{ok:!0};if(remaining.length===0)return{ok:!1,reason:"Per chiudere la smazzata devi lasciare in mano 1 carta da scartare."};if(remaining.length===1){let lastCard=remaining[0],closureCheck=getMeldsClosureValidation(updatedTeamMelds,match.rulesVariant,!0);if(!closureCheck.ok)return{ok:!1,reason:closureCheck.reason};if(isMatta(lastCard))return{ok:!1,reason:"Non puoi chiudere la smazzata scartando un Jolly o una Pinella (2): conserva una carta naturale per lo scarto finale."};if(match.forbiddenDiscardCardId&&lastCard.id===match.forbiddenDiscardCardId)return{ok:!1,reason:"Non puoi scartare la stessa carta singola appena raccolta dal monte scarti."}}return{ok:!0}}function handlePozzettoAlVoloIfTriggered(match,seat){let player=match.players[seat],team=match.teams[player.teamIndex];if(player.hand.length===0&&!team.pozzettoTaken&&match.pozzetti.length>0){let pozzettoCards=match.pozzetti.pop();if(match.mode==="5p"&&match.fivePlayerPhase==="initial"){let info=formFivePlayerDynamicTeams(match,seat,pozzettoCards),updatedTeam=match.teams[player.teamIndex];return match.turnSnapshot=cloneStateSubset({hand:player.hand,teamMelds:updatedTeam.melds,meldSeq:match.meldSeq}),match.canUndoTurnMelds=!1,match.forbiddenDiscardCardId=null,match.lastActionText=`${info.soloName} prende il Pozzetto da 18 al volo (Singolo)! Si formano le coppie: ${info.pairAName} vs ${info.pairBName}.`,pushActionLog(match,seat,"Prende il Pozzetto da 18 al volo (Singolo)!","pozzetto"),!0}if(match.mode==="3p"&&!isInternationalRules(match.rulesVariant)&&match.threePlayerPhase==="initial"){let info=formThreePlayerDynamicTeams(match,seat,pozzettoCards),updatedTeam=match.teams[player.teamIndex];return match.turnSnapshot=cloneStateSubset({hand:player.hand,teamMelds:updatedTeam.melds,meldSeq:match.meldSeq}),match.canUndoTurnMelds=!1,match.forbiddenDiscardCardId=null,match.lastActionText=`${info.soloName} prende il Pozzetto da 18 al volo (Singolo)! In coppia: ${info.pairName}.`,pushActionLog(match,seat,"Prende il Pozzetto da 18 al volo (Singolo)!","pozzetto"),!0}return team.pozzettoTaken=!0,player.hand=player.isHuman?match.handSortMode==="rank"?sortHandByRank(pozzettoCards):sortHandBySuit(pozzettoCards):sortHandBySuit(pozzettoCards),player.isHuman&&(match.recentHumanCardIds=[]),match.turnSnapshot=cloneStateSubset({hand:player.hand,teamMelds:team.melds,meldSeq:match.meldSeq,recentHumanCardIds:match.recentHumanCardIds||[]}),match.canUndoTurnMelds=!1,match.forbiddenDiscardCardId=null,match.lastActionText=`${player.name} ha preso il Pozzetto al volo e continua il turno!`,pushActionLog(match,seat,"Prende il Pozzetto al volo!","pozzetto"),!0}return!1}function playNewMeld(match,seat,cardIds,options={}){if(match.turnPhase!=="play"||match.currentTurnSeat!==seat)return{ok:!1,reason:"Devi prima pescare per poter calare un gioco."};if(!Array.isArray(cardIds)||cardIds.length<3)return{ok:!1,reason:"Seleziona almeno 3 carte per calare un nuovo gioco."};let player=match.players[seat],team=match.teams[player.teamIndex],idSet=new Set(cardIds),selectedCards=player.hand.filter(c=>idSet.has(c.id));if(selectedCards.length!==idSet.size)return{ok:!1,reason:"Carte selezionate non trovate nella mano."};let solved=validateMeld(selectedCards,options);if(!solved)return{ok:!1,reason:"Gioco non valido: forma una Scala dello stesso seme o una Combinazione di carte uguali (max 1 Matta)."};let newMeld={...solved,id:`meld_${match.meldSeq}`},updatedMelds=[...team.melds,newMeld],safety=checkPostPlayHandSafety(match,seat,idSet,updatedMelds);if(!safety.ok)return safety;match.meldSeq+=1,player.hand=player.hand.filter(c=>!idSet.has(c.id)),player.isHuman&&Array.isArray(match.recentHumanCardIds)&&(match.recentHumanCardIds=match.recentHumanCardIds.filter(id=>!idSet.has(id))),team.melds=updatedMelds,match.canUndoTurnMelds=!0;let achievedBurraco=newMeld.burracoType;match.lastActionText=`${player.name} ha calato ${newMeld.type==="sequence"?"una Scala":"una Combinazione"} (${newMeld.cards.length} carte)${achievedBurraco?` — Burraco ${achievedBurraco.toUpperCase()}!`:"."}`,pushActionLog(match,seat,`Cala ${newMeld.type==="sequence"?"Scala":"Tris"} (${newMeld.cards.length} carte)${achievedBurraco?` · BURRACO ${achievedBurraco.toUpperCase()}!`:""}`,achievedBurraco?"burraco":"meld");let tookPozzettoAlVolo=handlePozzettoAlVoloIfTriggered(match,seat);return{ok:!0,meld:newMeld,burracoAchieved:achievedBurraco||null,tookPozzettoAlVolo}}function attachCardsToMeld(match,seat,cardIds,meldId,options={}){if(match.turnPhase!=="play"||match.currentTurnSeat!==seat)return{ok:!1,reason:"Devi prima pescare per attaccare carte."};if(!Array.isArray(cardIds)||cardIds.length===0)return{ok:!1,reason:"Seleziona almeno 1 carta dalla tua mano da attaccare."};let player=match.players[seat],team=match.teams[player.teamIndex],meldIdx=team.melds.findIndex(m=>m.id===meldId);if(meldIdx===-1)return{ok:!1,reason:"Puoi attaccare carte solo ai giochi della tua squadra."};let existingMeld=team.melds[meldIdx],idSet=new Set(cardIds),selectedCards=player.hand.filter(c=>idSet.has(c.id));if(selectedCards.length!==idSet.size)return{ok:!1,reason:"Carte selezionate non trovate nella mano."};let updatedMeld=tryAttachToMeld(existingMeld,selectedCards,options);if(!updatedMeld)return{ok:!1,reason:"Le carte selezionate non possono essere attaccate a questo gioco."};let updatedMelds=team.melds.map((m,idx)=>idx===meldIdx?updatedMeld:m),safety=checkPostPlayHandSafety(match,seat,idSet,updatedMelds);if(!safety.ok)return safety;let prevBurraco=existingMeld.burracoType;player.hand=player.hand.filter(c=>!idSet.has(c.id)),player.isHuman&&Array.isArray(match.recentHumanCardIds)&&(match.recentHumanCardIds=match.recentHumanCardIds.filter(id=>!idSet.has(id))),team.melds=updatedMelds,match.canUndoTurnMelds=!0;let newBurraco=updatedMeld.burracoType&&updatedMeld.burracoType!==prevBurraco?updatedMeld.burracoType:null;match.lastActionText=`${player.name} ha attaccato ${selectedCards.length} ${selectedCards.length===1?"carta":"carte"}${newBurraco?` — Burraco ${newBurraco.toUpperCase()}!`:"."}`,pushActionLog(match,seat,`Attacca ${selectedCards.length} ${selectedCards.length===1?"carta":"carte"}${newBurraco?` · BURRACO ${newBurraco.toUpperCase()}!`:""}`,newBurraco?"burraco":"meld");let tookPozzettoAlVolo=handlePozzettoAlVoloIfTriggered(match,seat);return{ok:!0,meld:updatedMeld,burracoAchieved:newBurraco,tookPozzettoAlVolo}}function toggleTeamMeldWildEnd(match,seat,meldId){let player=match.players[seat],team=match.teams[player.teamIndex],idx=team.melds.findIndex(m=>m.id===meldId);return idx===-1?{ok:!1}:(team.melds[idx]=flipMeldWildEnd(team.melds[idx]),{ok:!0,meld:team.melds[idx]})}function discardCard(match,seat,cardId){if(match.turnPhase!=="play"||match.currentTurnSeat!==seat)return{ok:!1,reason:"Devi prima pescare una carta prima di scartare."};let player=match.players[seat],team=match.teams[player.teamIndex],cardIdx=player.hand.findIndex(c=>c.id===cardId);if(cardIdx===-1)return{ok:!1,reason:"Carta da scartare non trovata in mano."};let card=player.hand[cardIdx];if(match.forbiddenDiscardCardId&&card.id===match.forbiddenDiscardCardId&&player.hand.length>1)return{ok:!1,reason:"Non puoi scartare subito l’unica carta appena raccolta dal monte degli scarti."};if(player.hand.length===1&&team.pozzettoTaken){let closureCheck=getMeldsClosureValidation(team.melds,match.rulesVariant,!0);return closureCheck.ok?isMatta(card)?{ok:!1,reason:"Non puoi chiudere la smazzata scartando un Jolly o una Pinella (2)."}:(player.hand.splice(cardIdx,1),player.isHuman&&(match.recentHumanCardIds=[]),match.discardPile.push(card),match.turnSnapshot=null,match.canUndoTurnMelds=!1,pushActionLog(match,seat,`Chiude la smazzata scartando ${getCardFullName(card)}!`,"burraco"),finalizeHandScore(match,{closedTeamIndex:team.index,closedByName:player.name,reason:`${player.name} ha chiuso la smazzata scartando ${getCardFullName(card)}!`}),{ok:!0,discardedCard:card,closedHand:!0,matchOver:match.turnPhase==="match_over"}):{ok:!1,reason:closureCheck.reason}}player.hand.splice(cardIdx,1),player.isHuman&&(match.recentHumanCardIds=[]),match.discardPile.push(card),match.turnSnapshot=null,match.canUndoTurnMelds=!1;let tookPozzettoInBattuta=!1,dynamicPairsMsg="";if(player.hand.length===0&&!team.pozzettoTaken&&match.pozzetti.length>0){let pozzettoCards=match.pozzetti.pop();if(match.mode==="5p"&&match.fivePlayerPhase==="initial"){let info=formFivePlayerDynamicTeams(match,seat,pozzettoCards);tookPozzettoInBattuta=!0,dynamicPairsMsg=` ${info.soloName} prende il Pozzetto da 18 in battuta (Singolo)! Coppie formate: ${info.pairAName} vs ${info.pairBName}.`}else if(match.mode==="3p"&&!isInternationalRules(match.rulesVariant)&&match.threePlayerPhase==="initial"){let info=formThreePlayerDynamicTeams(match,seat,pozzettoCards);tookPozzettoInBattuta=!0,dynamicPairsMsg=` ${info.soloName} prende il Pozzetto da 18 in battuta (Singolo)! In coppia: ${info.pairName}.`}else team.pozzettoTaken=!0,player.hand=player.isHuman?match.handSortMode==="rank"?sortHandByRank(pozzettoCards):sortHandBySuit(pozzettoCards):sortHandBySuit(pozzettoCards),player.isHuman&&(match.recentHumanCardIds=[]),tookPozzettoInBattuta=!0}if(match.drewThirdToLastCard||match.deck.length<=2)return finishHandWithoutClosure(match,`${player.name} scarta ${getCardFullName(card)}. Ultime 2 carte nel tallone: fine smazzata senza chiusura.`),{ok:!0,discardedCard:card,tookPozzettoInBattuta,handEndedByDeckLimit:!0,matchOver:match.turnPhase==="match_over"};match.currentTurnSeat=(match.currentTurnSeat+1)%match.players.length,match.turnPhase="draw",match.forbiddenDiscardCardId=null,match.drewThirdToLastCard=!1;let nextPlayer=match.players[match.currentTurnSeat];return pushActionLog(match,seat,tookPozzettoInBattuta?`Scarta ${getCardFullName(card)} e prende il Pozzetto in battuta!`:`Scarta ${getCardFullName(card)}`,tookPozzettoInBattuta?"pozzetto":"discard"),dynamicPairsMsg?match.lastActionText=`${player.name} scarta ${getCardFullName(card)}.${dynamicPairsMsg} Tocca a ${nextPlayer.name}.`:match.lastActionText=tookPozzettoInBattuta?`${player.name} scarta ${getCardFullName(card)} e prende il Pozzetto in battuta! Tocca a ${nextPlayer.name}.`:`${player.name} ha scartato ${getCardFullName(card)}. Tocca a ${nextPlayer.name}.`,{ok:!0,discardedCard:card,tookPozzettoInBattuta,closedHand:!1}}function finishHandWithoutClosure(match,reasonText){match.turnSnapshot=null,match.canUndoTurnMelds=!1,finalizeHandScore(match,{closedTeamIndex:null,closedByName:null,reason:reasonText})}function finalizeHandScore(match,{closedTeamIndex,closedByName,reason}){if(isDynamicSoloMode(match)){let teamResults2=match.teams.map(team=>{let puliti=0,semipuliti=0,sporchi=0,tablePoints=0;for(let m of team.melds)m.burracoType==="pulito"?puliti+=1:m.burracoType==="semipulito"?semipuliti+=1:m.burracoType==="sporco"&&(sporchi+=1),tablePoints+=sumCardsPoints(m.cards);let memberSeats=team.memberSeats||match.players.filter(p=>p.teamIndex===team.index).map(p=>p.seat),handPoints=0;for(let s of memberSeats)handPoints+=sumCardsPoints(match.players[s]?.hand||[]);let closed=closedTeamIndex===team.index,missedPozzetto=!team.pozzettoTaken,score=calculateTeamHandScore({rulesVariant:match.rulesVariant,closed,missedPozzetto,puliti,semipuliti,sporchi,tablePoints,handPoints}),isPair=memberSeats.length===2,perPlayerPoints=isPair?splitPairPoints(score.totalPoints):score.totalPoints;for(let s of memberSeats)match.players[s]&&(match.players[s].totalScore=(match.players[s].totalScore||0)+perPlayerPoints);let newAvgTotal=memberSeats.reduce((acc,s)=>acc+(match.players[s]?.totalScore||0),0)/Math.max(1,memberSeats.length);return team.totalScore=Math.round(newAvgTotal),{teamIndex:team.index,teamName:team.name,memberSeats,isPair,perPlayerPoints,previousTotal:0,newTotal:team.totalScore,...score}}),playerStandings=match.players.map(p=>{let tRes=teamResults2.find(tr=>tr.memberSeats.includes(p.seat));return{seat:p.seat,name:p.name,isHuman:p.isHuman,handDelta:tRes?tRes.perPlayerPoints:0,totalScore:p.totalScore,roleLabel:tRes?tRes.isPair?"Coppia (÷2)":"Singolo (100%)":"Singolo"}}),summary2={handNumber:match.handNumber,timestamp:Date.now(),rulesVariant:match.rulesVariant||"classic",isDynamicStandings:!0,isFivePlayer:match.mode==="5p",isThreePlayer:match.mode==="3p",isSixPlayer:!1,closedTeamIndex,closedByName,reason,teamResults:teamResults2,playerStandings};match.lastHandSummary=summary2,match.handHistory.push(summary2),match.lastActionText=reason;let sortedPlayers=[...match.players].sort((a,b)=>b.totalScore-a.totalScore),top=sortedPlayers[0],second=sortedPlayers[1],uniqueLeader2=!second||top.totalScore>second.totalScore;match.targetScore>0&&top.totalScore>=match.targetScore&&uniqueLeader2?(match.winnerSeat=top.seat,match.winnerTeamIndex=top.teamIndex,match.turnPhase="match_over"):match.turnPhase="hand_over";return}let teamResults=match.teams.map(team=>{let puliti=0,semipuliti=0,sporchi=0,tablePoints=0;for(let m of team.melds)m.burracoType==="pulito"?puliti+=1:m.burracoType==="semipulito"?semipuliti+=1:m.burracoType==="sporco"&&(sporchi+=1),tablePoints+=sumCardsPoints(m.cards);let teamPlayers=match.players.filter(p=>p.teamIndex===team.index),handPoints=0;for(let tp of teamPlayers)handPoints+=sumCardsPoints(tp.hand);let closed=closedTeamIndex===team.index,missedPozzetto=!team.pozzettoTaken,score=calculateTeamHandScore({rulesVariant:match.rulesVariant,closed,missedPozzetto,puliti,semipuliti,sporchi,tablePoints,handPoints}),previousTotal=team.totalScore;team.totalScore+=score.totalPoints;for(let tp of teamPlayers)tp.totalScore=team.totalScore;return{teamIndex:team.index,teamName:team.name,seatsLabel:team.seatsLabel||"",memberSeats:team.memberSeats||teamPlayers.map(tp=>tp.seat),isPair:teamPlayers.length===2,perPlayerPoints:score.totalPoints,previousTotal,newTotal:team.totalScore,...score}}),summary={handNumber:match.handNumber,timestamp:Date.now(),rulesVariant:match.rulesVariant||"classic",isDynamicStandings:!1,isFivePlayer:!1,isThreePlayer:match.mode==="3p",isSixPlayer:match.mode==="6p",closedTeamIndex,closedByName,reason,teamResults};match.lastHandSummary=summary,match.handHistory.push(summary),match.lastActionText=reason;let sortedTeams=[...match.teams].sort((a,b)=>b.totalScore-a.totalScore),topTeam=sortedTeams[0],secondTeam=sortedTeams[1],uniqueLeader=!secondTeam||topTeam.totalScore>secondTeam.totalScore;match.targetScore>0&&topTeam.totalScore>=match.targetScore&&uniqueLeader?(match.winnerTeamIndex=topTeam.index,match.winnerSeat=topTeam.memberSeats?.[0]??topTeam.index,match.turnPhase="match_over"):match.turnPhase="hand_over"}function escapeHtml2(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function createDefaultCardSetupDraft(settings={}){let rulesVariant=settings.rulesVariant==="international"?"international":"classic";return{rulesVariant,mode:"2v2",difficulty:"normale",targetScore:rulesVariant==="international"?3005:2005,playerName:settings.playerName||"Tu"}}function formatSuspendedTimestamp2(ts){if(!ts)return"—";try{return new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(ts))}catch{return new Date(ts).toLocaleString("it-IT")}}function getCardMatchModeLabel(match){let isIntl=isInternationalRules(match?.rulesVariant);return match?.mode==="1v1"?"Singolo 1 contro 1":match?.mode==="3p"?isIntl?"3 Giocatori (Tutti vs Tutti)":"3 Giocatori (Solo vs Coppia)":match?.mode==="5p"?"5 Giocatori (3 Mazzi)":match?.mode==="6p"?"6 Giocatori (3 Coppie)":"Coppie 2 contro 2"}function getCardMatchScoreEntries(match){return match?isDynamicSoloTable(match)?(match.players||[]).map(p=>({name:shortSeatName(p.name),score:Number(p.totalScore)||0,livePts:0})):(match.teams||[]).map(t=>{let snap=computeLiveTeamSnapshot(match,t);return{name:shortSeatName(t.name),score:Number(t.totalScore)||0,livePts:match.turnPhase==="hand_over"?0:snap.liveTableTotal}}):[]}function renderActiveCardMatchReturnBanner(match){if(!match)return"";let scoresSummary=getCardMatchScoreEntries(match).map(e=>`${e.name}: ${e.score} pt${e.livePts>0?` (+${e.livePts})`:""}`).join(" • ");return`
  <div class="active-match-return-banner num">
    <div class="active-match-return-info">
      <span class="active-match-return-tag">${icon("cards",14)} Partita al Tavolo attualmente attiva</span>
      <div class="active-match-return-title">${escapeHtml2(getCardMatchModeLabel(match))} • Smazzata #${match.handNumber||1}</div>
      <div class="active-match-return-sub">${escapeHtml2(scoresSummary)}</div>
    </div>
    <div class="active-match-return-actions">
      ${match.turnPhase!=="match_over"?`<button type="button" class="btn btn-ghost" data-action="gm-suspend-match">
              ${icon("pause",15)} Sospendi Attuale
            </button>`:""}
      <button type="button" class="btn btn-gold" data-action="gm-back-to-active">
        ${icon("play",15)} Torna al Tavolo
      </button>
    </div>
  </div>`}function renderSuspendedCardMatchesSection(suspendedList=[],{showWhenEmpty=!0}={}){let items=Array.isArray(suspendedList)?suspendedList:[];return items.length===0?showWhenEmpty?`
    <section class="suspended-section is-empty-compact" aria-label="Partite sospese Tavolo contro IA">
      <div class="suspended-header">
        <div class="suspended-title-group">
          <h2 class="suspended-title">${icon("pause",18)} Partite sospese</h2>
          <span class="suspended-count-pill num">0</span>
        </div>
      </div>
      <p class="suspended-empty-note">
        Nessuna partita contro l’IA in pausa. Dal Tavolo premi il tasto <strong>Sospendi</strong> per metterla da parte, iniziarne un’altra e riprenderla esattamente da dove era rimasta.
      </p>
    </section>`:"":`
  <section class="suspended-section" aria-label="Partite sospese Tavolo contro IA">
    <div class="suspended-header">
      <div class="suspended-title-group">
        <h2 class="suspended-title">${icon("pause",18)} Partite sospese</h2>
        <span class="suspended-count-pill num">${items.length}</span>
      </div>
      <span style="font-size:0.78rem; color:var(--text-muted);">Stato completo carte, turno e punteggi salvato</span>
    </div>

    <div class="suspended-list">
      ${items.map(item=>{let isIntl=isInternationalRules(item.rulesVariant),scoreEntries=getCardMatchScoreEntries(item),maxScore=scoreEntries.length?Math.max(...scoreEntries.map(e=>e.score)):0,leadersCount=scoreEntries.filter(e=>e.score===maxScore).length,hasAnyCompletedHand=Array.isArray(item.handHistory)&&item.handHistory.length>0,diffLabel=item.difficulty==="esperto"?"IA Esperto":"IA Normale",humanCardsCount=Array.isArray(item.players?.[0]?.hand)?item.players[0].hand.length:0,deckCount=Array.isArray(item.deck)?item.deck.length:0,turnDesc="";return item.turnPhase==="hand_over"?turnDesc=`Fine Smazzata #${item.handNumber||1}`:item.currentTurnSeat===0?turnDesc=`Tuo turno (${item.turnPhase==="draw"?"Pesca":"Calata/Scarto"})`:turnDesc=`Turno di ${shortSeatName(item.players?.[item.currentTurnSeat]?.name||"IA")}`,`
          <div class="suspended-item" data-suspended-card-id="${escapeHtml2(item.id)}">
            <div class="suspended-item-body">
              <div class="suspended-item-top">
                <div class="suspended-badges">
                  <span class="suspended-mode-tag ${isIntl?"is-intl":""}">
                    ${icon(isIntl?"crown":"cards",13)}
                    ${escapeHtml2(getCardMatchModeLabel(item))} • ${isIntl?"Internazionali":"Normali"} • ${diffLabel}
                  </span>
                </div>
                <span class="suspended-date num">
                  ${icon("clock",13)}
                  ${escapeHtml2(formatSuspendedTimestamp2(item.suspendedAt||item.createdAt))}
                </span>
              </div>

              <div class="suspended-scores-row num">
                ${scoreEntries.map(entry=>{let isLeader=hasAnyCompletedHand&&entry.score===maxScore&&leadersCount===1;return`
                    <span class="suspended-score-chip ${isLeader?"is-leader":""}">
                      ${isLeader?icon("crown",13):""}
                      <span>${escapeHtml2(entry.name)}:</span>
                      <strong>${entry.score} pt</strong>
                      ${entry.livePts>0?`<small style="color:var(--text-secondary);"> (+${entry.livePts} tav.)</small>`:""}
                    </span>`}).join("")}
              </div>

              <div class="suspended-meta-row num">
                <span><strong>Smazzata #${item.handNumber||1}</strong></span>
                <span>•</span>
                <span>${escapeHtml2(turnDesc)}</span>
                ${item.turnPhase!=="hand_over"?`<span>•</span><span>Mano: ${humanCardsCount}c · Mazzo: ${deckCount}</span>`:""}
                <span>•</span>
                <span>Ob. ${item.targetScore||2005} pt</span>
              </div>
            </div>

            <div class="suspended-actions">
              <button
                type="button"
                class="btn btn-gold suspended-btn-resume"
                data-action="gm-resume-suspended"
                data-suspended-id="${escapeHtml2(item.id)}"
              >
                ${icon("play",14)} Riprendi
              </button>
              <button
                type="button"
                class="btn btn-danger suspended-btn-delete"
                data-action="gm-delete-suspended"
                data-suspended-id="${escapeHtml2(item.id)}"
                title="Elimina partita sospesa"
                aria-label="Elimina partita sospesa"
              >
                ${icon("trash",15)} Elimina
              </button>
            </div>
          </div>`}).join("")}
    </div>
  </section>`}function renderGiocaSection(state2,uiState2={}){let match=state2.activeCardMatch,suspended=Array.isArray(state2.suspendedCardMatches)?state2.suspendedCardMatches:[];if(!match||!!uiState2.viewingCardSetup){let setupCardHtml=renderCardMatchSetup(state2,uiState2.cardSetupDraft),activeBannerHtml=match?renderActiveCardMatchReturnBanner(match):"";return suspended.length>0?`<div class="setup-stack">
        ${activeBannerHtml}
        ${renderSuspendedCardMatchesSection(suspended,{showWhenEmpty:!0})}
        ${setupCardHtml}
      </div>`:`<div class="setup-stack">
      ${activeBannerHtml}
      ${setupCardHtml}
      ${renderSuspendedCardMatchesSection(suspended,{showWhenEmpty:!0})}
    </div>`}return renderActiveCardTable(match,uiState2,state2.settings||{})}function renderCardMatchSetup(state2,draft){let recents=state2.settings.recentNames||[],isIntl=draft.rulesVariant==="international",playerName=(draft.playerName||"Tu").trim()||"Tu",targetOptions=isIntl?[{val:1505,label:"1505 pt",sub:"Partita breve"},{val:2005,label:"2005 pt",sub:"Durata media"},{val:3005,label:"3005 pt",sub:"Internazionale"}]:[{val:1005,label:"1005 pt",sub:"Smazzata rapida"},{val:1505,label:"1505 pt",sub:"Durata media"},{val:2005,label:"2005 pt",sub:"Partita classica FIBur"}];return`
  <section class="club-card-elevated ${isIntl?"is-intl-surface":""}">
    <div class="section-heading">
      <div>
        <h1 class="section-title">${icon("cards",22)} Gioca a Burraco sul Tavolo Verde</h1>
        <p class="section-desc">Partita offline contro IA tattica • ${isIntl?"Modalità Internazionali: Chiusura +200 pt • Richiede 1 Burraco Pulito + 1 Burraco Sporco • Obiettivo 3005 pt.":"Modalità Normali (Classiche FIBur): Chiusura +100 pt • Almeno 1 Burraco • Obiettivo 2005 pt."}</p>
      </div>
      <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}">
        ${icon(isIntl?"crown":"cards",14)}
        ${isIntl?"Vista Internazionali":"Vista Normali"}
      </span>
    </div>

    <div class="field-group">
      <span class="field-label">Tipologia Regole e Vista di Gioco</span>
      <div class="rules-segmented" role="radiogroup" aria-label="Tipologia regole di gioco">
        <button
          type="button"
          class="rules-seg-option ${isIntl?"":"is-selected"}"
          data-action="gm-set-rules"
          data-rules="classic"
          role="radio"
          aria-checked="${!isIntl}"
        >
          <span class="rules-seg-title">Normali <em class="rules-seg-tag">Classiche</em></span>
          <small>Chiusura +100 · 1 Burraco · Ob. 2005 pt</small>
        </button>
        <button
          type="button"
          class="rules-seg-option is-intl-opt ${isIntl?"is-selected":""}"
          data-action="gm-set-rules"
          data-rules="international"
          role="radio"
          aria-checked="${isIntl}"
        >
          <span class="rules-seg-title">Internazionali <em class="rules-seg-tag">3005</em></span>
          <small>Chiusura +200 · Pulito + Sporco · Ob. 3005 pt</small>
        </button>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">1. Modalità di Gioco</span>
      <div class="pill-group">
        <button type="button" class="pill-option ${draft.mode==="1v1"?"is-selected":""}" data-action="gm-set-mode" data-mode="1v1">
          <span>Singolo 1 contro 1</span>
          <small>Sfida diretta contro Sofia (IA)</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="3p"?"is-selected":""}" data-action="gm-set-mode" data-mode="3p">
          <span>3 Giocatori</span>
          <small>${isIntl?"Tutti contro tutti · 3 pozzetti da 11":"Solo (18) vs Coppia (11)"}</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="2v2"?"is-selected":""}" data-action="gm-set-mode" data-mode="2v2">
          <span>A Coppie 2 contro 2</span>
          <small>In coppia con Giulia vs Lorenzo &amp; Matteo</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="5p"?"is-selected":""}" data-action="gm-set-mode" data-mode="5p">
          <span>5 Giocatori (3 Mazzi)</span>
          <small>Pozzo 18 Singolo vs 2 Coppie incrociate (11)</small>
        </button>
        <button type="button" class="pill-option ${draft.mode==="6p"?"is-selected":""}" data-action="gm-set-mode" data-mode="6p">
          <span>6 Giocatori (3 Coppie)</span>
          <small>Coppie incrociate: 1-4 · 2-5 · 3-6</small>
        </button>
      </div>
      ${draft.mode==="6p"?`<div class="six-setup-preview num" style="margin-top:10px;">
              <div class="six-setup-title">${icon("layers",15)} Tavolo a 6 Giocatori (3 Mazzi • 3 Pozzetti da 11) — 3 Coppie Incrociate per Seduta</div>
              <div class="six-setup-grid">
                <div class="six-setup-pair is-us"><strong>Coppia 1 (Posti 1 e 4):</strong> ${escapeHtml2(playerName)} &amp; Giulia</div>
                <div class="six-setup-pair"><strong>Coppia 2 (Posti 2 e 5):</strong> Sofia &amp; Matteo</div>
                <div class="six-setup-pair"><strong>Coppia 3 (Posti 3 e 6):</strong> Lorenzo &amp; Elena</div>
              </div>
            </div>`:draft.mode==="3p"&&isIntl?`<div class="six-setup-preview is-intl num" style="margin-top:10px;">
                <div class="six-setup-title">${icon("crown",15)} 3 Giocatori Internazionale — Tutti contro Tutti (3 Pozzetti da 11 carte • 3 Punteggi Separati)</div>
              </div>`:""}
    </div>

    <div class="field-group">
      <span class="field-label">2. Livello Avversari IA</span>
      <div class="pill-group">
        <button type="button" class="pill-option ${draft.difficulty==="normale"?"is-selected":""}" data-action="gm-set-difficulty" data-difficulty="normale">
          <span>Club Normale</span>
          <small>Gioco equilibrato e piacevole</small>
        </button>
        <button type="button" class="pill-option ${draft.difficulty==="esperto"?"is-selected":""}" data-action="gm-set-difficulty" data-difficulty="esperto">
          <span>Torneo Esperto</span>
          <small>Gestione matte, difesa scarti e chiusure</small>
        </button>
      </div>
    </div>

    <div class="field-group">
      <span class="field-label">3. Punteggio Obiettivo</span>
      <div class="pill-group">
        ${targetOptions.map(opt=>`
          <button type="button" class="pill-option num ${Number(draft.targetScore)===opt.val?"is-selected":""}" data-action="gm-set-target" data-target="${opt.val}">
            <span>${opt.label}</span>
            <small>${opt.sub}</small>
          </button>`).join("")}
      </div>
    </div>

    <div class="field-group">
      <label class="field-label" for="gm-player-name-input">4. Il Tuo Nome al Tavolo</label>
      <input
        id="gm-player-name-input"
        type="text"
        class="text-input"
        data-gm-input="playerName"
        value="${escapeHtml2(draft.playerName)}"
        maxlength="24"
        placeholder="Es. Tu"
      />
      ${recents.length>0?`<div class="chips-row">
              <span style="font-size:0.75rem; color:var(--text-muted); align-self:center; margin-right:2px;">Scelta rapida:</span>
              ${recents.slice(0,8).map(name=>`<span class="name-chip-group">
                      <button type="button" class="name-chip-main" data-action="gm-fill-name" data-name="${escapeHtml2(name)}">${escapeHtml2(name)}</button>
                      <button type="button" class="name-chip-del" data-action="remove-recent-name" data-name="${escapeHtml2(name)}" title="Rimuovi ${escapeHtml2(name)}" aria-label="Rimuovi ${escapeHtml2(name)}">×</button>
                    </span>`).join("")}
            </div>`:""}
    </div>

    <button type="button" class="btn btn-gold btn-block" style="min-height:54px; font-size:1.04rem; margin-top:8px;" data-action="gm-start-match">
      ${icon("cards",21)} Siediti al Tavolo (${isIntl?"Regole Internazionali":"Regole Normali"})
    </button>
  </section>`}function shortSeatName(name){return String(name??"").replace(/\s*\((?:IA|Compagn[oa])\)\s*/gi,"").trim()}function isDynamicSoloTable(match){return match.mode==="5p"||match.mode==="3p"&&!isInternationalRules(match.rulesVariant)}function isDynamicInitialPhase(match){return match.mode==="5p"&&match.fivePlayerPhase==="initial"||match.mode==="3p"&&!isInternationalRules(match.rulesVariant)&&match.threePlayerPhase==="initial"}var SIX_PLAYER_SEAT_PAIR_TAGS=["1-4","2-5","3-6","1-4","2-5","3-6"];function getSeatRoleBadge(match,player){let team=match.teams[player.teamIndex];if(!team)return"";if(match.mode==="5p"){if(match.fivePlayerPhase==="initial")return"";if(team.roleTag==="solo")return'<span class="burraco-ribbon is-pulito" title="Gioca da Singolo col Pozzetto da 18">18</span>';let label=team.roleTag==="pairA"?"A":"B",poz=team.pozzettoTaken?"+P":"";return`<span class="burraco-ribbon is-semipulito" title="${escapeHtml2(team.name)}">C.${label}${poz}</span>`}if(match.mode==="3p"&&!isInternationalRules(match.rulesVariant)){if(match.threePlayerPhase==="initial")return"";if(team.roleTag==="solo")return'<span class="burraco-ribbon is-pulito" title="Gioca da Singolo col Pozzetto da 18">18</span>';let poz=team.pozzettoTaken?"+P":"";return`<span class="burraco-ribbon is-semipulito" title="${escapeHtml2(team.name)}">COP${poz}</span>`}if(match.mode==="6p"){let pairSeats=SIX_PLAYER_SEAT_PAIR_TAGS[player.seat]||"",poz=team.pozzettoTaken?"+P":"";return`<span class="burraco-ribbon ${player.teamIndex===0?"is-pulito":"is-semipulito"}" title="${escapeHtml2(team.name)}">${pairSeats}${poz}</span>`}return team.pozzettoTaken?'<span class="burraco-ribbon is-pulito" title="Pozzetto preso">P</span>':""}function computeLiveTeamSnapshot(match,team){let tablePts=team.melds.reduce((acc,m)=>acc+sumCardsPoints(m.cards),0),{puliti,semipuliti,sporchi,dirtyCount,totalBurrachi}=getTeamBurracoCounts(team.melds),burracoBonus=puliti*200+semipuliti*150+sporchi*100,canClose=!!team.pozzettoTaken&&teamMeetsClosureRequirement(match,team);return{tablePts,puliti,semipuliti,sporchi,dirtyCount,totalBurrachi,burracoBonus,liveTableTotal:tablePts+burracoBonus,pozzettoTaken:!!team.pozzettoTaken,canClose}}function getMeldCompactRangeLabel(meld){if(!meld||!Array.isArray(meld.entries)||meld.entries.length===0)return"";if(meld.type==="combination"||meld.type==="group")return`${getRankLabel(meld.targetRank)}×${meld.cards.length}`;let firstSlot=meld.startSlot??meld.minSlot??meld.entries[0]?.slot,lastSlot=meld.endSlot??meld.maxSlot??meld.entries[meld.entries.length-1]?.slot,slotToLabel=slot=>slot===1||slot===14?"A":getRankLabel(slot);return firstSlot&&lastSlot?`${slotToLabel(firstSlot)}–${slotToLabel(lastSlot)}`:`${meld.cards.length}c`}function renderActionFeedBar(match){let log=Array.isArray(match.actionLog)?match.actionLog:[];if(log.length===0)return"";let recent=log.slice(-4).reverse();return`
  <div class="action-feed-strip num" role="button" tabindex="0" data-action="gm-open-action-log" title="Tocca per aprire la cronologia completa delle mosse della mano">
    <span class="feed-clock-tag">${icon("clock",12)}<span>Mosse</span></span>
    <div class="feed-chips-scroll">
      ${recent.map((entry,i)=>`
        <span class="feed-chip role-${entry.role} kind-${entry.kind} ${i===0?"is-latest":""}">
          <strong>${escapeHtml2(entry.actor)}:</strong> ${escapeHtml2(entry.text)}
        </span>`).join("")}
    </div>
  </div>`}function renderOverviewSeatsCompass(match,human){let cur=match.currentTurnSeat,isDynamic=isDynamicSoloTable(match),inInitial=isDynamicInitialPhase(match),isIntl=isInternationalRules(match.rulesVariant),renderCompassSeat=(p,extraPosClass="")=>{if(!p)return"";let isTurn=cur===p.seat,isMe=p.seat===0,isPartner=!isMe&&!inInitial&&p.teamIndex===human.teamIndex,tookPoz=match.teams[p.teamIndex]?.pozzettoTaken,sixPairTag=match.mode==="6p"?`P${p.seat+1} · C${p.seat%3+1} (${SIX_PLAYER_SEAT_PAIR_TAGS[p.seat]})`:"",roleTag=match.mode==="6p"?isPartner?`${sixPairTag} ★`:sixPairTag:isMe?"TU":isPartner?"COMPAGN★":"AVVERSARIO";return`
      <div class="compass-seat ${extraPosClass} ${isTurn?"is-turn":""} ${isMe?"is-me":""} ${isPartner?"is-partner":""}">
        <div class="cs-top">
          <span class="cs-name">${escapeHtml2(shortSeatName(p.name))}</span>
          <span class="cs-cards num" title="${p.hand.length} carte in mano">${p.hand.length} 🂠</span>
        </div>
        <div class="cs-sub num">
          <span class="cs-role">${isDynamic?`${p.totalScore}pt`:roleTag}</span>
          ${isDynamic?getSeatRoleBadge(match,p):`<span class="cs-poz ${tookPoz?"is-taken":""}">${tookPoz?"Pozzo ✓":"No Pozzo"}</span>`}
        </div>
      </div>`};return match.mode==="1v1"?`
      <div class="overview-compass is-1v1 num">
        ${renderCompassSeat(match.players[1],"pos-north")}
        <div class="compass-felt-badge">TAVOLO 1 vs 1 • SENSO ORARIO</div>
        ${renderCompassSeat(match.players[0],"pos-south")}
      </div>`:match.mode==="3p"?`
      <div class="overview-compass is-3p num">
        <div class="compass-row-mid">
          ${renderCompassSeat(match.players[1],"pos-west")}
          <div class="compass-center-emblem" title="${isIntl?"Tutti contro tutti • 3 pozzetti da 11 carte":"Solo (Pozzetto 18) contro Coppia (Pozzetto 11)"}">
            <span>↻</span>
            <small>${isIntl?"3×11":"18+11"}</small>
          </div>
          ${renderCompassSeat(match.players[2],"pos-east")}
        </div>
        <div class="compass-row-bot">
          ${renderCompassSeat(match.players[0],"pos-south")}
        </div>
      </div>`:match.mode==="2v2"?`
      <div class="overview-compass is-2v2 num">
        <div class="compass-row-top">
          ${renderCompassSeat(match.players[2],"pos-north")}
        </div>
        <div class="compass-row-mid">
          ${renderCompassSeat(match.players[1],"pos-west")}
          <div class="compass-center-emblem" title="Ordine di turno in senso orario">
            <span>↻</span>
            <small>TURNO</small>
          </div>
          ${renderCompassSeat(match.players[3],"pos-east")}
        </div>
        <div class="compass-row-bot">
          ${renderCompassSeat(match.players[0],"pos-south")}
        </div>
      </div>`:match.mode==="6p"?`
      <div class="overview-compass is-6p num">
        <div class="compass-row-top">
          ${renderCompassSeat(match.players[3],"pos-north")}
        </div>
        <div class="compass-row-mid">
          ${renderCompassSeat(match.players[2],"pos-west")}
          <div class="compass-center-emblem" title="6 Giocatori • 3 Coppie Incrociate (1-4, 2-5, 3-6) in senso orario">
            <span>↻</span>
            <small>1-4·2-5·3-6</small>
          </div>
          ${renderCompassSeat(match.players[4],"pos-east")}
        </div>
        <div class="compass-row-mid">
          ${renderCompassSeat(match.players[1],"pos-west")}
          <div class="compass-felt-badge">3 COPPIE INCROCIATE</div>
          ${renderCompassSeat(match.players[5],"pos-east")}
        </div>
        <div class="compass-row-bot">
          ${renderCompassSeat(match.players[0],"pos-south")}
        </div>
      </div>`:`
    <div class="overview-compass is-5p num">
      <div class="compass-5p-grid">
        ${match.players.map(p=>renderCompassSeat(p,"")).join("")}
      </div>
    </div>`}function renderOverviewRadarCompare(match,human){if(isDynamicInitialPhase(match))return`
      <div class="overview-radar-bar is-single num">
        <div class="radar-col is-us">
          <span class="radar-team">Tu (Corsa Pozzo 18)</span>
          <strong class="radar-pts">+${computeLiveTeamSnapshot(match,match.teams[human.teamIndex]).liveTableTotal} pt in tavola</strong>
          <span class="radar-tags">
            <span class="r-tag">${human.hand.length} carte</span>
            <span class="r-tag">${match.pozzetti.length} pozzi rimasti</span>
          </span>
        </div>
      </div>`;let ourTeam=match.teams[human.teamIndex]||match.teams[0],rivalTeams=match.teams.filter(t=>t.index!==ourTeam.index),isIntl=isInternationalRules(match.rulesVariant),renderCol=(team,isUs)=>{let s=computeLiveTeamSnapshot(match,team),label=isUs?match.mode==="1v1"||match.mode==="3p"&&isIntl?"TU":match.mode==="6p"?"NOI (1-4)":isDynamicSoloTable(match)?team.roleTag==="solo"?"TU (18)":"TUA COPPIA":"NOI":match.mode==="5p"||match.mode==="3p"||match.mode==="6p"?team.shortLabel||shortSeatName(team.name):match.mode==="1v1"?shortSeatName(team.name):"LORO",closeTagLabel=s.canClose?"Può chiudere!":isIntl&&s.pozzettoTaken?"Serve 1P+1S":"No chiusura",burrachiTag=isIntl?`P:${s.puliti} S:${s.dirtyCount}`:`Burrachi: ${s.totalBurrachi}`;return`
      <div class="radar-col ${isUs?"is-us":"is-them"}">
        <div class="radar-head">
          <span class="radar-team">${escapeHtml2(label)} · <small>Partita ${team.totalScore}pt</small></span>
          <strong class="radar-pts">+${s.liveTableTotal} pt</strong>
        </div>
        <div class="radar-tags">
          <span class="r-tag ${s.pozzettoTaken?"is-ok":"is-pending"}">${s.pozzettoTaken?"Pozzo ✓":"Pozzo —"}</span>
          <span class="r-tag ${s.totalBurrachi>0?"is-gold":""}">${burrachiTag}</span>
          <span class="r-tag ${s.canClose?"is-ready":""}">${closeTagLabel}</span>
        </div>
      </div>`};return`
    <div class="overview-radar-bar ${rivalTeams.length>1?"is-3way":""} num">
      ${renderCol(ourTeam,!0)}
      ${rivalTeams.map(rt=>renderCol(rt,!1)).join("")}
    </div>`}function renderActiveCardTable(match,uiState2,settings={}){let human=match.players[0],isHumanTurn=match.currentTurnSeat===0,isHumanDraw=isHumanTurn&&match.turnPhase==="draw",isHumanPlay=isHumanTurn&&match.turnPhase==="play",is5p=match.mode==="5p",is3p=match.mode==="3p",is6p=match.mode==="6p",isIntl=isInternationalRules(match.rulesVariant),isDynamic=isDynamicSoloTable(match),inInitial=isDynamicInitialPhase(match),showHintBtn=settings.showHints===!0,viewMode=settings.tableViewMode==="panoramica"?"panoramica":settings.tableViewMode==="standard"?"standard":"tappeto",isBaize=viewMode==="tappeto",isOverview=viewMode==="panoramica",isTwoColTable=isBaize||isOverview,selectedSet=new Set(uiState2.selectedCardIds||[]),selectedCards=human.hand.filter(c=>selectedSet.has(c.id)),candidateNewMeld=isHumanPlay&&selectedCards.length>=3?validateMeld(selectedCards):null,canDropDiscard=isHumanPlay&&selectedCards.length===1,activeHint=uiState2.activeHint||null,hintCardSet=new Set(activeHint?.cardIds||[]),recentDrawnSet=new Set([...Array.isArray(match.recentHumanCardIds)?match.recentHumanCardIds:[],...Array.isArray(uiState2.justDrawnCardIds)?uiState2.justDrawnCardIds:[]]),isDrawnSettled=!!uiState2.justDrawnSettled,recentDrawnCardsInHand=human.hand.filter(c=>recentDrawnSet.has(c.id)),currentPlayer=match.players[match.currentTurnSeat]||human,phaseInstruction="";match.turnPhase==="hand_over"||match.turnPhase==="match_over"?phaseInstruction="Smazzata conclusa":isHumanDraw?phaseInstruction="Tocca il Mazzo o la striscia degli Scarti per pescare":isHumanPlay?phaseInstruction=canDropDiscard?"Tocca la striscia Scarti per buttare la carta (o un tuo gioco per attaccare)":selectedCards.length>=3?candidateNewMeld?"Tocca il tuo quadrante sul Tappeto (o Cala) per mettere giù il gioco!":"Combinazione non valida: scegli una scala o un tris":"Seleziona le carte e tocca il Tappeto per calare, o 1 carta e tocca Scarti":phaseInstruction=`Turno di ${shortSeatName(currentPlayer.name)}...`;let nonHumanPlayers=match.players.filter(p=>!p.isHuman),visibleDiscards=isBaize?match.discardPile:match.discardPile.slice(-8),humanTeam=match.teams[human.teamIndex]||match.teams[0],otherTeams=match.teams.filter(t=>t.index!==humanTeam.index),isThreeZoneTable=!inInitial&&match.teams.length===3,ourSnap=computeLiveTeamSnapshot(match,humanTeam),isMatchActiveTurn=match.turnPhase!=="hand_over"&&match.turnPhase!=="match_over",isOurTeamTurn=isMatchActiveTurn&&!!humanTeam.memberSeats?.includes(match.currentTurnSeat),getTeamHudLabel=(team,isUs)=>isUs?match.mode==="1v1"||is3p&&isIntl?shortSeatName(human.name):is6p?"C1 (1-4)":isDynamic?team.roleTag==="solo"?`${shortSeatName(human.name)} (18)`:"Noi (Cop.)":"Noi":match.mode==="1v1"||is3p&&isIntl?shortSeatName(team.name):is6p||isDynamic?team.shortLabel||shortSeatName(team.name):"Loro",scoreboardLinesHtml="";inInitial?scoreboardLinesHtml=`
      <div class="lds-line ${isOurTeamTurn?"is-active-turn":""}">
        <span class="lds-name">${escapeHtml2(shortSeatName(human.name))}</span>
        <span class="lds-vals"><strong>${ourSnap.liveTableTotal}</strong> <span class="lds-sep">\\</span> ${human.totalScore+ourSnap.liveTableTotal}</span>
      </div>
      <div class="lds-line ${!isHumanTurn&&isMatchActiveTurn?"is-active-turn":""}">
        <span class="lds-name">M${match.handNumber} · ${match.players.length}G</span>
        <span class="lds-vals">Pozzo 18 · Ob. ${match.targetScore}</span>
      </div>`:scoreboardLinesHtml=[humanTeam,...otherTeams].map((team,idx)=>{let isUs=idx===0,snap=isUs?ourSnap:computeLiveTeamSnapshot(match,team),isTurn=isMatchActiveTurn&&!!team.memberSeats?.includes(match.currentTurnSeat),runningBase=isUs&&isDynamic?human.totalScore:team.totalScore;return`
          <div class="lds-line ${isTurn?"is-active-turn":""}">
            <span class="lds-name">${escapeHtml2(getTeamHudLabel(team,isUs))}</span>
            <span class="lds-vals"><strong>${snap.liveTableTotal}</strong> <span class="lds-sep">\\</span> ${runningBase+snap.liveTableTotal}</span>
            ${snap.pozzettoTaken?'<span class="lds-poz" title="Pozzetto preso">P</span>':""}
          </div>`}).join("");let closureBonusVal=getClosureBonusValue(match.rulesVariant),rulesSummaryBarHtml=isIntl?`<div class="table-rules-bar is-intl num">
        <span class="table-rules-pill is-intl" title="Vista Regole Internazionali: Chiusura +200 pt • Richiede Pozzetto + almeno 1 Burraco Pulito e 1 Burraco Sporco • Obiettivo ${match.targetScore} pt">
          ${icon("crown",12)}
          <span>Internazionali · +${closureBonusVal} · Ob. ${match.targetScore}</span>
        </span>
        <div class="closure-progress-chips" aria-label="Requisiti di chiusura Internazionali">
          <span class="cp-chip ${ourSnap.pozzettoTaken?"is-met":""}">Pozzo ${ourSnap.pozzettoTaken?"✓":"—"}</span>
          <span class="cp-chip ${ourSnap.puliti>=1?"is-met":""}">Pulito ${ourSnap.puliti>=1?"✓":"0/1"}</span>
          <span class="cp-chip ${ourSnap.dirtyCount>=1?"is-met":""}">Sporco ${ourSnap.dirtyCount>=1?"✓":"0/1"}</span>
          ${ourSnap.canClose?'<span class="cp-chip is-ready">Chiusura +200 ✓</span>':""}
        </div>
      </div>`:`<div class="table-rules-bar is-classic num">
        <span class="table-rules-pill is-classic" title="Vista Regole Normali (Classiche FIBur): Chiusura +100 pt • Richiede Pozzetto e almeno 1 Burraco • Obiettivo ${match.targetScore} pt">
          ${icon("cards",12)}
          <span>Normali · +${closureBonusVal} · Ob. ${match.targetScore}</span>
        </span>
        <div class="closure-progress-chips" aria-label="Requisiti di chiusura Normali">
          <span class="cp-chip ${ourSnap.pozzettoTaken?"is-met":""}">Pozzo ${ourSnap.pozzettoTaken?"✓":"—"}</span>
          <span class="cp-chip ${ourSnap.totalBurrachi>=1?"is-met":""}">Burraco ${ourSnap.totalBurrachi>=1?"✓":"0/1"}</span>
          ${ourSnap.canClose?'<span class="cp-chip is-ready">Chiusura +100 ✓</span>':""}
        </div>
      </div>`,meldsAreaHtml="";if(inInitial){let othersWithMelds=otherTeams.filter(t=>t.melds.length>0),othersBoxHtml=`
      <div class="meld-zone ${isBaize?"is-baize-quadrant":""} ${othersWithMelds.length===0&&!isTwoColTable?"is-empty":""}">
        <div class="meld-zone-header num">
          <span class="meld-zone-title">Altri</span>
          <span class="meld-zone-pts">Pozzo 18</span>
        </div>
        <div class="melds-list ${isBaize?"is-baize-columns":""}">
          ${othersWithMelds.length===0?'<div class="meld-empty-hint">Campo vuoto</div>':othersWithMelds.map(ot=>ot.melds.map(meld=>renderMeldGroup(meld,{isOurZone:!1,ownerTag:shortSeatName(ot.name),isHumanPlay:!1,selectedCards:[],isHintTarget:!1,viewMode})).join("")).join("")}
        </div>
      </div>`,ourBoxHtml=renderTeamMeldZone(humanTeam,{isOurZone:!0,zoneTitle:isTwoColTable?"Tu (18)":`Tu (${shortSeatName(human.name)}) • Corsa Pozzo 18`,isHumanPlay,selectedCards,candidateNewMeld,activeHint,viewMode});meldsAreaHtml=isBaize?`${othersBoxHtml}${ourBoxHtml}`:`${ourBoxHtml}${othersBoxHtml}`}else if(isThreeZoneTable){let ourZoneTitle=is6p?isTwoColTable?"Noi (1-4)":`Coppia 1 (Posti 1-4) • ${shortSeatName(human.name)} & Giulia`:is3p&&isIntl?isTwoColTable?shortSeatName(human.name):`Tu (${shortSeatName(human.name)}) • Tutti contro Tutti`:isTwoColTable?humanTeam.roleTag==="solo"?"Singolo (18)":"Tua Coppia":humanTeam.roleTag==="solo"?`Singolo (18) • ${shortSeatName(humanTeam.name)}`:`Tua Coppia • ${humanTeam.name}`,ourBoxHtml=renderTeamMeldZone(humanTeam,{isOurZone:!0,zoneTitle:ourZoneTitle,isHumanPlay,selectedCards,candidateNewMeld,activeHint,viewMode}),othersBoxesHtml=otherTeams.map(ot=>renderTeamMeldZone(ot,{isOurZone:!1,zoneTitle:isTwoColTable?ot.shortLabel||shortSeatName(ot.name):is3p&&isIntl?shortSeatName(ot.name):ot.name,isHumanPlay:!1,selectedCards:[],candidateNewMeld:null,activeHint:null,viewMode})).join("");meldsAreaHtml=isBaize?`${othersBoxesHtml}${ourBoxHtml}`:`${ourBoxHtml}${othersBoxesHtml}`}else{let rivalTeam=otherTeams[0]||match.teams[1]||humanTeam,ourZoneTitle=isDynamic?isTwoColTable?humanTeam.roleTag==="solo"?"Tu (18)":"Noi (Cop.)":humanTeam.roleTag==="solo"?`Singolo (18) • ${shortSeatName(humanTeam.name)}`:`Tua Coppia • ${humanTeam.name}`:isTwoColTable?match.mode==="1v1"?shortSeatName(human.name):"Noi":match.mode==="1v1"?"I Tuoi Giochi":`Noi (${shortSeatName(human.name)} & Giulia)`,oppZoneTitle=isDynamic?isTwoColTable?rivalTeam.shortLabel||shortSeatName(rivalTeam.name):rivalTeam.name:isTwoColTable?match.mode==="1v1"?shortSeatName(rivalTeam.name):"Loro":match.mode==="1v1"?shortSeatName(rivalTeam.name):"Avversari",ourZoneHtml=renderTeamMeldZone(humanTeam,{isOurZone:!0,zoneTitle:ourZoneTitle,isHumanPlay,selectedCards,candidateNewMeld,activeHint,viewMode}),oppZoneHtml=renderTeamMeldZone(rivalTeam,{isOurZone:!1,zoneTitle:oppZoneTitle,isHumanPlay:!1,selectedCards:[],candidateNewMeld:null,activeHint:null,viewMode});meldsAreaHtml=isBaize?`${oppZoneHtml}${ourZoneHtml}`:`${ourZoneHtml}${oppZoneHtml}`}let pozzettiTitle=is5p?match.pozzetti.length===3?"3 Pozzetti: 1 da 18 carte (Singolo) + 2 da 11 carte (Coppie)":`Pozzetti da 11 rimasti: ${match.pozzetti.length}`:is3p&&!isIntl?match.pozzetti.length===2?"2 Pozzetti: 1 da 18 carte (Singolo) + 1 da 11 carte (Coppia)":`Pozzetto da 11 rimasto: ${match.pozzetti.length}`:is3p&&isIntl?`3 Pozzetti individuali da 11 carte (Tutti contro Tutti), rimasti: ${match.pozzetti.length}`:is6p?`3 Pozzetti da 11 carte per le 3 Coppie incrociate (1-4, 2-5, 3-6), rimasti: ${match.pozzetti.length}`:`Pozzetti rimasti: ${match.pozzetti.length}`,pozzettiLabel=is5p&&match.pozzetti.length===3||is3p&&!isIntl&&match.pozzetti.length===2?"18+11":is3p&&isIntl||is6p?"3×11":"POZZI",cleanLastAction=String(match.lastActionText||"").replace(/\s*\((?:IA|Compagn[oa])\)/gi,""),viewToggleMeta=viewMode==="tappeto"?{iconName:"baize",label:"Tappeto",nextDesc:"Passa a Vista Panoramica Bussola"}:viewMode==="panoramica"?{iconName:"overview",label:"Bussola",nextDesc:"Passa a Vista Lista Classica"}:{iconName:"cards",label:"Classica",nextDesc:"Passa al Tappeto Reale a colonne"},discardZoneAction="",discardZoneLabel="Monte degli scarti";return canDropDiscard?(discardZoneAction="gm-discard",discardZoneLabel="Tocca qui per scartare la carta selezionata"):isHumanDraw&&match.discardPile.length>0?(discardZoneAction="gm-draw-discard",discardZoneLabel=`Tocca per raccogliere tutti gli scarti (${match.discardPile.length} carte)`):match.discardPile.length>0&&(discardZoneAction="gm-open-discards",discardZoneLabel=`Vedi tutti gli scarti (${match.discardPile.length} carte)`),`
  <div class="burraco-table-layout view-${viewMode} ${isIntl?"is-intl-table":"is-classic-table"} ${isOverview?"is-overview-mode":""} ${isBaize?"is-baize-mode":""}">
    <!-- TOP STRIP: Rules View Banner + Live Parziale \\ Totale Scoreboard + Seats + View Switcher -->
    <div class="table-top-strip">
      ${rulesSummaryBarHtml}
      <div class="table-hud-row num">
        <div class="live-dual-scoreboard ${isThreeZoneTable?"is-3-teams":""}" data-action="gm-open-history" role="button" tabindex="0" title="Punteggio Parziale in tavola \\ Totale partita (tocca per il dettaglio smazzate)">
          ${scoreboardLinesHtml}
        </div>

        <div class="table-hud-actions">
          <button
            type="button"
            class="icon-btn hud-mini-btn hud-view-toggle is-gold"
            data-action="gm-toggle-table-view"
            title="${viewToggleMeta.nextDesc}"
            aria-label="Cambia vista del tavolo"
          >
            ${icon(viewToggleMeta.iconName,15)}
            <span>${viewToggleMeta.label}</span>
          </button>
          ${showHintBtn&&(isHumanDraw||isHumanPlay)?`<button
                  type="button"
                  class="icon-btn hud-mini-btn is-gold"
                  data-action="gm-hint"
                  title="Suggerimento mossa"
                  aria-label="Suggerimento mossa"
                >
                  ${icon("hint",15)}
                </button>`:""}
          <button
            type="button"
            class="icon-btn hud-mini-btn"
            data-action="gm-open-history"
            title="Storico smazzate e punteggi partita (M${match.handNumber} · Obiettivo ${match.targetScore})"
          >
            ${icon("scoreboard",15)}
            <span class="num">M${match.handNumber}</span>
          </button>
          ${match.turnPhase!=="match_over"?`<button
                  type="button"
                  class="icon-btn hud-mini-btn"
                  data-action="gm-suspend-match"
                  title="Sospendi partita (metti da parte in Partite sospese)"
                  aria-label="Sospendi partita"
                >
                  ${icon("pause",14)}
                </button>`:""}
          <button
            type="button"
            class="icon-btn hud-mini-btn"
            data-action="gm-confirm-exit"
            title="Menu tavolo, sospendi o inizia nuova partita"
            aria-label="Menu o esci dal tavolo"
          >
            ${icon("arrowLeft",15)}
          </button>
        </div>
      </div>

      ${isOverview?renderOverviewSeatsCompass(match,human):`<div class="seats-bar ${isBaize?"is-baize-avatars":""} num">
              <div class="seat-pill ${isHumanTurn?"is-turn":""} is-me-pill">
                ${is6p?'<span class="seat-pts">P1</span>':""}
                <span class="seat-name">${escapeHtml2(shortSeatName(human.name))}</span>
                <span class="seat-cards-count num">${human.hand.length}🂠</span>
                ${isDynamic?`<span class="seat-pts">${human.totalScore}p</span>`:""}
                ${getSeatRoleBadge(match,human)}
              </div>
              ${nonHumanPlayers.map(p=>{let isTurn=match.currentTurnSeat===p.seat,isPartner=!inInitial&&p.teamIndex===human.teamIndex;return`
                  <div class="seat-pill ${isTurn?"is-turn":""} ${isPartner?"is-partner":""}">
                    ${is6p?`<span class="seat-pts">P${p.seat+1}</span>`:""}
                    <span class="seat-name">${escapeHtml2(shortSeatName(p.name))}${isPartner&&!isDynamic?" ★":""}</span>
                    <span class="seat-cards-count num">${p.hand.length}🂠</span>
                    ${isDynamic?`<span class="seat-pts">${p.totalScore}p</span>`:""}
                    ${getSeatRoleBadge(match,p)}
                  </div>`}).join("")}
            </div>`}
      ${isBaize?"":renderActionFeedBar(match)}
    </div>

    ${isOverview?renderOverviewRadarCompare(match,human):""}

    <!-- BAIZE FIELD QUADRANTS: Opponent Melds (Left) & Our Melds (Right, with Direct Tap-to-Meld!) -->
    <div class="table-melds-area ${isThreeZoneTable?"is-3-zones":""} ${isTwoColTable?"is-side-by-side":""} ${isBaize?"is-baize-field":""}">
      ${meldsAreaHtml}
    </div>

    <!-- CENTER BAIZE BELT: Mazzo (Left) + Spread Open Discard Strip (Center, Tap-to-Pick & Tap-to-Discard!) + Pozzetti (Right) -->
    <div class="table-center-strip ${isBaize?"is-baize-belt":""}">
      <div class="center-decks-row">
        <div class="baize-deck-slot">
          ${renderCardBack({label:"MAZZO",count:match.deck.length,interactive:isHumanDraw,hinted:activeHint?.action==="draw_deck",dataAttrs:isHumanDraw?'data-action="gm-draw-deck" title="Tocca per pescare 1 carta dal Mazzo"':'title="Mazzo coperto"'})}
        </div>

        <div
          class="discard-pile-zone ${isBaize?"is-spread-rail":""} ${match.discardPile.length>0?"is-inspectable":""} ${isHumanDraw&&match.discardPile.length>0?"is-pickable":""} ${canDropDiscard?"is-drop-ready":""} ${activeHint?.action==="draw_discard"?"is-hinted":""}"
          ${discardZoneAction?`data-action="${discardZoneAction}" role="button" tabindex="0" aria-label="${escapeHtml2(discardZoneLabel)}" title="${escapeHtml2(discardZoneLabel)}"`:""}
        >
          ${canDropDiscard?`<div class="discard-drop-overlay num">
                  <span>↓ Tocca qui per scartare</span>
                </div>`:""}
          ${match.discardPile.length===0?`<span class="discard-empty-label">${canDropDiscard?"Tocca qui per scartare":"Monte Scarti vuoto"}</span>`:`<div class="discard-spread-scroll">
                  <div class="discard-fan ${isBaize?"is-open-spread":""}">
                    ${visibleDiscards.map((card,idx)=>renderPlayingCard(card,{compact:!0,staticCard:!0,badgeLabel:""})).join("")}
                  </div>
                </div>`}
          ${match.discardPile.length>0?`<button
                  type="button"
                  class="discard-zoom-pill num"
                  data-action="gm-open-discards"
                  title="Ingrandisci tutte le ${match.discardPile.length} carte scartate"
                >
                  ${icon("eye",13)}
                  <span>${match.discardPile.length}</span>
                </button>`:""}
        </div>

        <div class="baize-pozzetti-slot">
          ${renderCardBack({label:pozzettiLabel,count:match.pozzetti.length,interactive:!1,dataAttrs:`${match.pozzetti.length===0?'style="opacity:0.38;"':""} title="${escapeHtml2(pozzettiTitle)}"`})}
        </div>
      </div>

      <div class="status-banner-pill" role="button" tabindex="0" data-action="gm-open-action-log" title="Tocca per aprire la cronologia completa delle mosse">
        <span class="status-phase-line">${escapeHtml2(phaseInstruction)}</span>
        ${cleanLastAction?`<span class="status-action-line">${icon("clock",11)} ${escapeHtml2(cleanLastAction)}</span>`:""}
      </div>
    </div>

    <!-- PLAYER HAND DOCK: Contextual Zero-Waste Action Bar + Spacious Fanned Hand -->
    <div class="player-hand-dock ${isHumanTurn?"is-my-turn":""}">
      <div class="hand-dock-topbar">
        <div class="hand-context-actions">
          ${candidateNewMeld?`<button
                  type="button"
                  class="btn btn-gold table-cta-btn"
                  data-action="gm-play-meld"
                >
                  ${icon("plus",16)}
                  <span>Cala ${candidateNewMeld.type==="sequence"?"Scala":"Tris"} (${selectedCards.length})</span>
                </button>`:""}
          ${isHumanPlay&&selectedCards.length===1?`<button
                  type="button"
                  class="btn btn-gold table-cta-btn"
                  data-action="gm-discard"
                >
                  ${icon("check",16)}
                  <span>Scarta</span>
                </button>`:""}
          ${!candidateNewMeld&&!(isHumanPlay&&selectedCards.length===1)?`<span class="hand-context-hint num">
                  ${isHumanDraw?"Pesca dal Mazzo o raccogli Scarti":isHumanPlay?selectedCards.length>=3?"Selezione non valida (scegli scala o tris)":selectedCards.length===2?"Seleziona la 3ª carta o tocca un tuo gioco":`La tua mano (${human.hand.length}) · tocca carte per giocare`:`La tua mano (${human.hand.length} carte)`}
                </span>`:""}
        </div>

        <div class="hand-micro-tools">
          ${recentDrawnCardsInHand.length>0?`<button
                  type="button"
                  class="hand-drawn-locator-pill num ${isDrawnSettled?"is-settled":"is-popped"}"
                  data-action="gm-focus-drawn"
                  title="${isDrawnSettled?"Tocca per rivedere un istante quale carta avevi pescato":"Tocca per rimettere subito giù la carta pescata"}"
                >
                  <span class="hdl-star">${isDrawnSettled?"•":"↓"}</span>
                  ${recentDrawnCardsInHand.length===1?`<span class="hdl-lbl">Pescata:</span><strong>${recentDrawnCardsInHand[0].isJolly?"JOLLY":getRankLabel(recentDrawnCardsInHand[0].rank,!1)}</strong><span class="hdl-suit-chip">${suitSvg(recentDrawnCardsInHand[0].suit,12)}</span>`:`<span class="hdl-lbl">Raccolte:</span><strong>+${recentDrawnCardsInHand.length}</strong>`}
                </button>`:""}
          ${selectedCards.length>0?`<button
                  type="button"
                  class="hand-pill-tool"
                  data-action="gm-clear-selection"
                  title="Deseleziona carte (${selectedCards.length})"
                >
                  ${icon("close",14)}
                  <span class="num">${selectedCards.length}</span>
                </button>`:""}
          ${isHumanPlay&&match.canUndoTurnMelds?`<button
                  type="button"
                  class="hand-pill-tool"
                  data-action="gm-undo-melds"
                  title="Annulla calate del turno"
                >
                  ${icon("undo",14)}
                </button>`:""}
          <button
            type="button"
            class="hand-pill-tool"
            data-action="gm-toggle-sort"
            title="Ordina la mano per ${match.handSortMode==="suit"?"Valore":"Seme"}"
          >
            ${icon("sort",14)}
            <span>${match.handSortMode==="suit"?"Valore":"Seme"}</span>
          </button>
        </div>
      </div>

      <div class="hand-cards-scroll">
        <div class="hand-cards-fan ${human.hand.length>=13?"is-crowded":""}">
          ${human.hand.map(card=>{let isRecent=recentDrawnSet.has(card.id);return renderPlayingCard(card,{selected:selectedSet.has(card.id),hinted:hintCardSet.has(card.id),justDrawn:isRecent&&!isDrawnSettled,recentDrawn:isRecent&&isDrawnSettled,dataAttrs:`data-action="gm-toggle-card" data-card-id="${card.id}"`})}).join("")}
        </div>
      </div>
    </div>
  </div>`}function renderTeamMeldZone(team,{isOurZone,zoneTitle,isHumanPlay,selectedCards,candidateNewMeld=null,activeHint,viewMode="tappeto"}){let isBaize=viewMode==="tappeto",isOverview=viewMode==="panoramica",isTwoCol=isBaize||isOverview,tablePts=team.melds.reduce((acc,m)=>acc+sumCardsPoints(m.cards),0),burrachiCount=team.melds.filter(m=>!!m.burracoType).length,isEmpty=team.melds.length===0,canDropNewMeld=!!(isOurZone&&isHumanPlay&&candidateNewMeld),dropZoneAttrs=canDropNewMeld?`data-action="gm-drop-new-meld" role="button" tabindex="0" title="Tocca qui sul tappeto per calare subito ${candidateNewMeld.type==="sequence"?"la Scala":"il Tris"} (${selectedCards.length} carte)"`:"";return`
  <div class="meld-zone ${isOurZone?"is-our-zone":"is-opp-zone"} ${isEmpty&&!isTwoCol?"is-empty":""} ${isOverview?"is-overview-zone":""} ${isBaize?"is-baize-quadrant":""} ${canDropNewMeld?"is-drop-ready":""}" ${dropZoneAttrs}>
    <div class="meld-zone-header num">
      <span class="meld-zone-title">
        ${escapeHtml2(zoneTitle||team.name)}${!isTwoCol&&team.pozzettoTaken?" · Pozzo":""}
      </span>
      <span style="display:inline-flex; align-items:center; gap:5px; flex-shrink:0;">
        <span class="meld-zone-pts">${tablePts}pt${burrachiCount>0?`·${burrachiCount}B`:""}</span>
        ${isEmpty?"":`<button
                type="button"
                class="zone-expand-btn"
                data-action="gm-open-melds-zoom"
                data-team-index="${team.index}"
                title="Ingrandisci i giochi di ${escapeHtml2(zoneTitle||team.name)}"
                aria-label="Ingrandisci giochi"
              >${icon("expand",12)}</button>`}
      </span>
    </div>

    ${canDropNewMeld?`<button type="button" class="baize-drop-meld-cta num" data-action="gm-play-meld">
            ${icon("plus",14)}
            <span>Tocca qui per calare ${candidateNewMeld.type==="sequence"?"Scala":"Tris"} (${selectedCards.length})</span>
          </button>`:""}

    ${isEmpty?`<div class="meld-empty-hint">${canDropNewMeld?"":isTwoCol?isOurZone?"Tocca qui quando hai un gioco da calare":"Campo vuoto":isOurZone?"Nessun gioco calato":"Tavolo vuoto"}</div>`:`<div class="melds-list ${isOverview?"is-overview-pills":""} ${isBaize?"is-baize-columns":""}">
            ${team.melds.map(meld=>renderMeldGroup(meld,{isOurZone,ownerTag:"",isHumanPlay,selectedCards,isHintTarget:!!(activeHint&&activeHint.meldId===meld.id),viewMode})).join("")}
          </div>`}
  </div>`}function renderMeldGroup(meld,{isOurZone,ownerTag,isHumanPlay,selectedCards,isHintTarget,viewMode="tappeto"}){let isBaize=viewMode==="tappeto",isOverview=viewMode==="panoramica",canAttach=isOurZone&&isHumanPlay&&selectedCards.length>0&&!!tryAttachToMeld(meld,selectedCards),classes=["meld-group",isBaize?"is-baize-col":"",isOverview?"is-overview-pill":"",meld.burracoType?`burraco-${meld.burracoType}`:"",canAttach?"is-attachable":"",isHintTarget?"is-hint-target":""].filter(Boolean).join(" "),interactiveAttrs=isOurZone&&isHumanPlay&&selectedCards.length>0?`data-action="gm-attach-meld" data-meld-id="${meld.id}" title="${canAttach?"Tocca per attaccare subito le carte selezionate a questo gioco":"Le carte selezionate non sono attaccabili a questo gioco"}"`:`data-action="gm-open-meld-detail" data-meld-id="${meld.id}" title="Tocca per vedere le carte di questo gioco in grande"`;if(isBaize){let orderedTopDown=meld.type==="sequence"?[...meld.entries||[]].reverse():[...meld.entries||[]],colBadge="";return meld.burracoType==="pulito"?colBadge='<span class="baize-col-burraco is-pulito" title="Burraco Pulito +200">★200</span>':meld.burracoType==="semipulito"?colBadge='<span class="baize-col-burraco is-semipulito" title="Burraco Semipulito +150">★150</span>':meld.burracoType==="sporco"&&(colBadge='<span class="baize-col-burraco is-sporco" title="Burraco Sporco +100">★100</span>'),`
    <div class="${classes} ${orderedTopDown.length>=7?"is-tall-col":""}" ${interactiveAttrs}>
      ${ownerTag?`<span class="baize-col-owner">${escapeHtml2(ownerTag)}</span>`:""}
      ${colBadge}
      <div class="baize-col-stack">
        ${orderedTopDown.map(entry=>renderPlayingCard(entry.card,{columnCard:!0,role:entry.role,isNaturalPinella:!!entry.isNaturalPinella})).join("")}
      </div>
      <div class="baize-col-foot num">
        <span>${meld.cards.length}c</span>
        ${canAttach?'<span class="baize-col-plus">+</span>':""}
      </div>
    </div>`}if(isOverview){let rangeLabel=getMeldCompactRangeLabel(meld),hasWild=meld.entries?.some(e=>e.role==="wild"),shortRibbon="";return meld.burracoType==="pulito"?shortRibbon='<span class="burraco-ribbon is-pulito">B+200</span>':meld.burracoType==="semipulito"?shortRibbon='<span class="burraco-ribbon is-semipulito">B+150</span>':meld.burracoType==="sporco"&&(shortRibbon='<span class="burraco-ribbon is-sporco">B+100</span>'),`
    <div class="${classes} num" ${interactiveAttrs}>
      <div class="ov-pill-main">
        <span class="ov-pill-suit">
          ${meld.type==="sequence"?suitSvg(meld.suit,13):'<span class="ov-tris-tag">TRIS</span>'}
          <strong>${escapeHtml2(rangeLabel)}</strong>
          ${hasWild?'<span class="ov-wild-dot" title="Contiene Matta">★</span>':""}
        </span>
        <span class="ov-pill-count">${meld.cards.length}c · ${meld.cardPoints}pt</span>
      </div>
      ${shortRibbon||ownerTag||canAttach?`<div class="ov-pill-sub">
              ${ownerTag?`<span style="color:var(--gold); font-weight:700;">${escapeHtml2(ownerTag)}</span>`:""}
              ${shortRibbon}
              ${canAttach?'<span class="ov-attach-cue">+ Attacca</span>':""}
            </div>`:""}
    </div>`}let typeLabel=meld.type==="sequence"?`${suitSvg(meld.suit,11)} Scala`:`Comb. ${getRankLabel(meld.targetRank)}`,ribbonHtml="";return meld.burracoType==="pulito"?ribbonHtml='<span class="burraco-ribbon is-pulito">PULITO +200</span>':meld.burracoType==="semipulito"?ribbonHtml='<span class="burraco-ribbon is-semipulito">SEMIPULITO +150</span>':meld.burracoType==="sporco"&&(ribbonHtml='<span class="burraco-ribbon is-sporco">SPORCO +100</span>'),`
  <div class="${classes}" ${interactiveAttrs}>
    ${ownerTag?`<div style="font-size:0.65rem; font-weight:700; color:var(--gold);">${escapeHtml2(ownerTag)}</div>`:""}
    <div class="meld-cards-fan">
      ${meld.entries.map(entry=>renderPlayingCard(entry.card,{mini:!0,role:entry.role,isNaturalPinella:!!entry.isNaturalPinella})).join("")}
    </div>
    <div class="meld-meta-bar num">
      <span style="display:inline-flex; align-items:center; gap:4px; color:var(--text-secondary);">
        ${typeLabel} (${meld.cards.length}) • ${meld.cardPoints}pt
      </span>
      <span style="display:inline-flex; align-items:center; gap:4px;">
        ${ribbonHtml}
        ${isOurZone&&isHumanPlay&&meld.canFlipWildEnd?`<button
                type="button"
                class="name-chip num"
                style="min-height:22px; padding:1px 6px; font-size:0.64rem;"
                data-action="gm-flip-wild"
                data-meld-id="${meld.id}"
                title="Sposta la Matta all’altro estremo della scala"
              >
                ${icon("refresh",11)} ${meld.wildEnd==="high"?"Matta ←":"Matta →"}
              </button>`:""}
      </span>
    </div>
  </div>`}function renderIndividualStandingsStrip(playerStandings,playerCount=5){if(!Array.isArray(playerStandings)||playerStandings.length===0)return"";let sorted=[...playerStandings].sort((a,b)=>b.totalScore-a.totalScore);return`
  <div class="club-card" style="padding:12px 14px; margin-top:12px;">
    <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:var(--gold); margin-bottom:8px;">
      Classifica Individuale (${playerCount} Giocatori)
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:8px;" class="num">
      ${sorted.map((p,idx)=>`
        <div class="club-badge ${idx===0?"badge-gold":""}" style="padding:5px 11px;">
          <strong>#${idx+1} ${escapeHtml2(p.name)}</strong>: ${p.totalScore} pt
          <span style="font-size:0.74rem; opacity:0.85;">(${formatSignedPoints(p.handDelta)})</span>
        </div>`).join("")}
    </div>
  </div>`}function renderCardHandOverModal(match){if(!match||match.turnPhase!=="hand_over"&&match.turnPhase!=="match_over")return"";let summary=match.lastHandSummary;if(!summary)return"";let isMatchOver=match.turnPhase==="match_over",isIntl=isInternationalRules(match.rulesVariant),isDynamic=isDynamicSoloTable(match),closeBonus=getClosureBonusValue(match.rulesVariant),winnerName=isDynamic?match.players[match.winnerSeat??0]?.name:match.teams[match.winnerTeamIndex??0]?.name,winnerScore=isDynamic?match.players[match.winnerSeat??0]?.totalScore:match.teams[match.winnerTeamIndex??0]?.totalScore,humanWon=isDynamic?match.winnerSeat===0:match.winnerTeamIndex===(match.players[0]?.teamIndex??0);return`
  <div class="modal-backdrop">
    <div class="modal-sheet is-wide is-roomy ${isIntl?"is-intl-surface":""}" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2 class="modal-title num">
          ${icon(isMatchOver?"trophy":"scoreboard",22)}
          ${isMatchOver?`Partita Conclusa — Smazzata #${summary.handNumber}`:`Riepilogo Smazzata #${summary.handNumber}`}
        </h2>
        <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}">
          ${icon(isIntl?"crown":"cards",13)}
          ${isIntl?`Internazionali (+${closeBonus})`:`Normali (+${closeBonus})`}
        </span>
      </div>

      ${isMatchOver&&winnerName?`<div class="club-card-elevated" style="border-color:var(--gold); margin-bottom:16px; display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
              <div class="brand-crest" style="width:52px; height:52px;">${icon(humanWon?"trophy":"crown",26)}</div>
              <div>
                <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.05em; color:var(--gold); font-weight:700;">
                  ${humanWon?"Vittoria al Tavolo!":"Traguardo Raggiunto"}
                </div>
                <div style="font-size:1.2rem; font-weight:800;">
                  ${escapeHtml2(winnerName)} vince la partita con <span class="num">${winnerScore}</span> punti!
                </div>
                <div style="font-size:0.82rem; color:var(--text-secondary); margin-top:2px;">
                  Partita salvata automaticamente nello Storico e nelle Statistiche.
                </div>
              </div>
            </div>`:""}

      <p style="margin:0 0 14px; font-size:0.9rem; color:var(--text-secondary);">
        ${escapeHtml2(summary.reason)}
      </p>

      ${renderHandBreakdownTable(summary.teamResults,{isDynamic:!!(summary.isDynamicStandings||summary.isFivePlayer),rulesVariant:summary.rulesVariant||match.rulesVariant})}
      ${summary.isDynamicStandings||summary.isFivePlayer?renderIndividualStandingsStrip(summary.playerStandings,match.players.length):""}

      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:18px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost" data-action="gm-confirm-exit">
            ${icon("arrowLeft",17)} Menu Tavolo
          </button>
          ${isMatchOver?"":`<button type="button" class="btn btn-ghost" data-action="gm-suspend-match" title="Metti da parte questa partita in Partite sospese per riprenderla più tardi">
                  ${icon("pause",16)} Sospendi Partita
                </button>`}
        </div>
        ${isMatchOver?`<button type="button" class="btn btn-gold" style="min-width:210px;" data-action="gm-finish-match">
                ${icon("cards",19)} Nuova Partita
              </button>`:`<button type="button" class="btn btn-gold" style="min-width:220px;" data-action="gm-next-hand">
                ${icon("check",19)} Prossima Smazzata (#${match.handNumber+1})
              </button>`}
      </div>
    </div>
  </div>`}function renderTableHistoryModal(match){if(!match)return"";let isIntl=isInternationalRules(match.rulesVariant),isDynamic=isDynamicSoloTable(match),closeBonus=getClosureBonusValue(match.rulesVariant);return`
  <div class="modal-backdrop" data-action="gm-close-history-backdrop">
    <div class="modal-sheet is-wide is-roomy ${isIntl?"is-intl-surface":""}" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <h2 class="modal-title num">${icon("scoreboard",21)} Storico Smazzate della Partita</h2>
          <span class="rules-mode-badge ${isIntl?"is-intl":"is-classic"}">
            ${icon(isIntl?"crown":"cards",13)}
            ${isIntl?`Internazionali (+${closeBonus} · Ob. ${match.targetScore})`:`Normali (+${closeBonus} · Ob. ${match.targetScore})`}
          </span>
        </div>
        <button type="button" class="icon-btn" data-action="gm-close-history" aria-label="Chiudi">
          ${icon("close",20)}
        </button>
      </div>

      ${isDynamic?renderIndividualStandingsStrip(match.players.map(p=>({seat:p.seat,name:p.name,totalScore:p.totalScore,handDelta:0})),match.players.length):""}

      ${match.handHistory.length===0?`<p style="color:var(--text-muted); font-size:0.92rem; margin-top:12px;">Nessuna smazzata ancora conclusa in questa partita. Obiettivo: <strong class="num">${match.targetScore} pt</strong>.</p>`:`<div style="display:grid; gap:14px; margin-top:12px;">
              ${match.handHistory.map(h=>`
                <div class="club-card" style="padding:14px;">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:6px;">
                    <strong class="num">Smazzata #${h.handNumber}</strong>
                    <span style="font-size:0.8rem; color:var(--text-secondary);">${escapeHtml2(h.reason)}</span>
                  </div>
                  ${renderHandBreakdownTable(h.teamResults,{isDynamic:!!(h.isDynamicStandings||h.isFivePlayer),rulesVariant:h.rulesVariant||match.rulesVariant})}
                </div>`).join("")}
            </div>`}

      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap; margin-top:16px;">
        ${match.turnPhase!=="match_over"?`<button type="button" class="btn btn-ghost" data-action="gm-suspend-match">
                ${icon("pause",16)} Sospendi Partita
              </button>`:"<span></span>"}
        <button type="button" class="btn btn-gold" data-action="gm-close-history">Chiudi</button>
      </div>
    </div>
  </div>`}function renderHandBreakdownTable(teamResults=[],options={}){let opts=typeof options=="boolean"?{isDynamic:options}:options||{},isDynamic=!!opts.isDynamic,rulesVariant=opts.rulesVariant||"classic",closeBonus=getClosureBonusValue(rulesVariant),rows=[{label:`Chiusura (+${closeBonus})`,val:r=>r.closed?`+${r.closureBonus||closeBonus}`:"—"},{label:"Pozzetto",val:r=>r.missedPozzetto?"−100 (Non preso)":"Preso"},{label:"Burrachi Puliti (+200)",val:r=>r.puliti>0?`${r.puliti} (+${r.pulitiPoints})`:"0"},{label:"Burrachi Semipuliti (+150)",val:r=>r.semipuliti>0?`${r.semipuliti} (+${r.semipulitiPoints})`:"0"},{label:"Burrachi Sporchi (+100)",val:r=>r.sporchi>0?`${r.sporchi} (+${r.sporchiPoints})`:"0"},{label:"Punti Carte in Tavola (+)",val:r=>`+${r.tablePoints}`},{label:"Punti Carte in Mano (−)",val:r=>r.handPoints>0?`−${r.handPoints}`:"0"}];return`
  <div class="hands-table-wrap">
    <table class="hands-table num">
      <thead>
        <tr>
          <th>Voce Punteggio</th>
          ${teamResults.map(r=>`<th>${escapeHtml2(r.teamName)}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${rows.map(row=>`
          <tr>
            <td style="color:var(--text-secondary);">${row.label}</td>
            ${teamResults.map(r=>`<td>${row.val(r)}</td>`).join("")}
          </tr>`).join("")}
        <tr style="background:var(--surface-inset); font-weight:700;">
          <td>Totale Formazione</td>
          ${teamResults.map(r=>`<td class="${r.totalPoints>=0?"pts-pos":"pts-neg"}">${formatSignedPoints(r.totalPoints)}</td>`).join("")}
        </tr>
        ${isDynamic?`<tr style="font-weight:800;">
                <td>Quota Individuale</td>
                ${teamResults.map(r=>`<td style="color:var(--gold);">${formatSignedPoints(r.perPlayerPoints)} pt ${r.isPair?'<small style="opacity:0.8;">(÷2)</small>':'<small style="opacity:0.8;">(100%)</small>'}</td>`).join("")}
              </tr>`:`<tr style="font-weight:800;">
                <td>Totale Partita</td>
                ${teamResults.map((r,idx)=>`<td style="${idx===0?"color:var(--gold); ":""}font-size:1.05rem;">${r.newTotal} pt</td>`).join("")}
              </tr>`}
      </tbody>
    </table>
  </div>`}function renderDiscardInspectorModal(match,uiState2){if(!match||!uiState2?.showDiscardModal)return"";let pile=Array.isArray(match.discardPile)?match.discardPile:[],isHumanDraw=match.currentTurnSeat===0&&match.turnPhase==="draw",totalPts=sumCardsPoints(pile),ordered=[...pile].reverse();return`
  <div class="modal-backdrop" data-action="gm-close-discards-backdrop">
    <div class="modal-sheet is-wide is-roomy" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h2 class="modal-title num">
            ${icon("cards",22)} Monte degli Scarti (${pile.length} ${pile.length===1?"carta":"carte"})
          </h2>
          <div style="font-size:0.82rem; color:var(--text-secondary); margin-top:2px;">
            Valore totale nel monte: <strong class="num" style="color:var(--gold);">${totalPts} pt</strong> • Dall’ultima scartata (in cima) alla prima
          </div>
        </div>
        <button type="button" class="icon-btn" data-action="gm-close-discards" aria-label="Chiudi finestra scarti">
          ${icon("close",20)}
        </button>
      </div>

      ${ordered.length===0?`<div class="club-card" style="text-align:center; padding:24px; color:var(--text-muted);">
              Il monte degli scarti è vuoto.
            </div>`:`<div class="zoom-cards-grid">
              ${ordered.map((card,idx)=>renderPlayingCard(card,{large:!0,staticCard:!0,badgeLabel:idx===0?"IN CIMA":`#${pile.length-idx}`})).join("")}
            </div>`}

      <div class="modal-footer-actions">
        <button type="button" class="btn btn-ghost" data-action="gm-close-discards">
          Chiudi
        </button>
        ${isHumanDraw&&pile.length>0?`<button type="button" class="btn btn-gold" style="min-width:220px;" data-action="gm-draw-discard">
                ${icon("cards",19)} Raccogli Tutte (${pile.length} ${pile.length===1?"carta":"carte"})
              </button>`:""}
      </div>
    </div>
  </div>`}function renderMeldInspectorModal(match,uiState2){let focus=uiState2?.zoomedMeldFocus;if(!match||!focus)return"";let human=match.players[0],isHumanPlay=match.currentTurnSeat===0&&match.turnPhase==="play",selectedSet=new Set(uiState2.selectedCardIds||[]),selectedCards=human.hand.filter(c=>selectedSet.has(c.id)),targetTeam=null,targetMelds=[];if(focus.meldId){for(let t of match.teams)if(t.melds.find(m=>m.id===focus.meldId)){targetTeam=t,targetMelds=t.melds;break}}else typeof focus.teamIndex=="number"&&(targetTeam=match.teams.find(t=>t.index===focus.teamIndex)||null,targetMelds=targetTeam?targetTeam.melds:[]);if(!targetTeam)return"";let isOurTeam=targetTeam.index===human.teamIndex,totalPts=targetMelds.reduce((acc,m)=>acc+sumCardsPoints(m.cards),0);return`
  <div class="modal-backdrop" data-action="gm-close-melds-zoom-backdrop">
    <div class="modal-sheet is-wide is-roomy" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h2 class="modal-title num">
            ${icon("expand",20)} Giochi in Tavola — ${escapeHtml2(shortSeatName(targetTeam.name))}
          </h2>
          <div style="font-size:0.82rem; color:var(--text-secondary); margin-top:2px;">
            ${targetMelds.length} ${targetMelds.length===1?"gioco calato":"giochi calati"} • Totale in tavola: <strong class="num" style="color:var(--gold);">${totalPts} pt</strong>
          </div>
        </div>
        <button type="button" class="icon-btn" data-action="gm-close-melds-zoom" aria-label="Chiudi ingrandimento giochi">
          ${icon("close",20)}
        </button>
      </div>

      <div style="display:grid; gap:14px;">
        ${targetMelds.map(meld=>{let isHighlighted=focus.meldId===meld.id,canAttach=isOurTeam&&isHumanPlay&&selectedCards.length>0&&!!tryAttachToMeld(meld,selectedCards),typeLabel=meld.type==="sequence"?`${suitSvg(meld.suit,14)} Scala`:`Combinazione di ${getRankLabel(meld.targetRank)}`,ribbonHtml="";return meld.burracoType==="pulito"?ribbonHtml='<span class="burraco-ribbon is-pulito">PULITO +200</span>':meld.burracoType==="semipulito"?ribbonHtml='<span class="burraco-ribbon is-semipulito">SEMIPULITO +150</span>':meld.burracoType==="sporco"&&(ribbonHtml='<span class="burraco-ribbon is-sporco">SPORCO +100</span>'),`
            <div class="club-card ${isHighlighted?"is-zoom-focused":""}" style="padding:14px;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:10px;" class="num">
                <strong style="display:inline-flex; align-items:center; gap:6px; font-size:0.96rem;">
                  ${typeLabel} (${meld.cards.length} carte • ${meld.cardPoints} pt)
                </strong>
                <div style="display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  ${ribbonHtml}
                  ${isOurTeam&&isHumanPlay&&meld.canFlipWildEnd?`<button
                          type="button"
                          class="name-chip num"
                          data-action="gm-flip-wild"
                          data-meld-id="${meld.id}"
                        >
                          ${icon("refresh",13)} ${meld.wildEnd==="high"?"Sposta Matta ←":"Sposta Matta →"}
                        </button>`:""}
                  ${canAttach?`<button
                          type="button"
                          class="btn btn-gold"
                          style="min-height:36px; padding:0 12px; font-size:0.82rem;"
                          data-action="gm-attach-meld"
                          data-meld-id="${meld.id}"
                        >
                          ${icon("plus",15)} Attacca selezionate (${selectedCards.length})
                        </button>`:""}
                </div>
              </div>

              <div class="zoom-meld-cards-row">
                ${meld.entries.map(entry=>renderPlayingCard(entry.card,{large:!0,staticCard:!0,role:entry.role,isNaturalPinella:!!entry.isNaturalPinella,badgeLabel:entry.role==="wild"?"MATTA":""})).join("")}
              </div>
            </div>`}).join("")}
      </div>

      <div class="modal-footer-actions">
        <button type="button" class="btn btn-gold" style="min-width:160px;" data-action="gm-close-melds-zoom">
          ${icon("check",18)} Chiudi Vista
        </button>
      </div>
    </div>
  </div>`}function renderActionLogModal(match,uiState2){if(!match||!uiState2?.showActionLogModal)return"";let log=Array.isArray(match.actionLog)?[...match.actionLog].reverse():[];return`
  <div class="modal-backdrop" data-action="gm-close-action-log-backdrop">
    <div class="modal-sheet is-roomy" role="dialog" aria-modal="true">
      <div class="modal-header">
        <div>
          <h2 class="modal-title num">
            ${icon("clock",21)} Cronologia Mosse — Smazzata #${match.handNumber}
          </h2>
          <div style="font-size:0.81rem; color:var(--text-secondary); margin-top:2px;">
            Dall’ultima mossa giocata a ritroso • Utile per ricordare scarti e pozzetti
          </div>
        </div>
        <button type="button" class="icon-btn" data-action="gm-close-action-log" aria-label="Chiudi cronologia">
          ${icon("close",20)}
        </button>
      </div>

      ${log.length===0?`<div class="club-card" style="text-align:center; padding:22px; color:var(--text-muted);">
              Nessuna mossa registrata in questa smazzata.
            </div>`:`<div class="action-log-list num">
              ${log.map((entry,idx)=>`
                <div class="action-log-row role-${entry.role} ${idx===0?"is-latest":""}">
                  <span class="alog-actor">${escapeHtml2(entry.actor)}</span>
                  <span class="alog-text">${escapeHtml2(entry.text)}</span>
                </div>`).join("")}
            </div>`}

      <div class="modal-footer-actions">
        <button type="button" class="btn btn-gold" style="min-width:150px;" data-action="gm-close-action-log">
          ${icon("check",18)} Chiudi
        </button>
      </div>
    </div>
  </div>`}function escapeHtml3(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function formatItalianDate(ts){if(!ts)return"—";try{return new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(ts))}catch{return new Date(ts).toLocaleDateString("it-IT")}}function renderRegoleSection(state2){let stats=state2.stats||{},archive=Array.isArray(state2.archive)?state2.archive:[],totalBurrachi=(stats.cardBurrachiPuliti||0)+(stats.cardBurrachiSemipuliti||0)+(stats.cardBurrachiSporchi||0)+(stats.scorekeeperBurrachiTotal||0),candidatesBest=[stats.cardBestHandScore,stats.scorekeeperBestHandScore].filter(v=>typeof v=="number"&&!Number.isNaN(v)),bestHandScore=candidatesBest.length>0?Math.max(...candidatesBest):null,storagePersistent=isPersistentStorageAvailable();return`
  <div style="display:grid; gap:18px;">
    <!-- 1. KPI Statistics Summary -->
    <section>
      <div class="section-heading">
        <div>
          <h1 class="section-title">${icon("trophy",22)} Statistiche &amp; Archivio del Club</h1>
          <p class="section-desc">I tuoi risultati complessivi al Tavolo da Gioco IA e nei Tavoli Segnapunti dal vivo.</p>
        </div>
      </div>

      <div class="stats-kpi-grid num">
        <div class="kpi-box">
          <div class="kpi-val">${stats.cardMatchesWon||0} / ${stats.cardMatchesPlayed||0}</div>
          <div class="kpi-label">Partite Vinte / Giocate al Tavolo</div>
          <div style="font-size:0.73rem; color:var(--text-muted); margin-top:4px;">
            ${stats.cardHandsPlayed||0} smazzate giocate contro IA
          </div>
        </div>

        <div class="kpi-box">
          <div class="kpi-val">${totalBurrachi}</div>
          <div class="kpi-label">Burrachi Realizzati</div>
          <div style="font-size:0.73rem; color:var(--text-muted); margin-top:4px;">
            Tavolo: ${stats.cardBurrachiPuliti||0} Puliti • ${stats.cardBurrachiSemipuliti||0} Semi • ${stats.cardBurrachiSporchi||0} Sporchi
          </div>
        </div>

        <div class="kpi-box">
          <div class="kpi-val">${bestHandScore!==null?`${formatSignedPoints(bestHandScore)} pt`:"—"}</div>
          <div class="kpi-label">Record Miglior Smazzata</div>
          <div style="font-size:0.73rem; color:var(--text-muted); margin-top:4px;">
            Punteggio massimo in singola mano
          </div>
        </div>

        <div class="kpi-box">
          <div class="kpi-val">${stats.scorekeeperMatchesCompleted||0}</div>
          <div class="kpi-label">Tavoli Segnapunti Registrati</div>
          <div style="font-size:0.73rem; color:var(--text-muted); margin-top:4px;">
            ${stats.scorekeeperHandsRecorded||0} smazzate dal vivo annotate
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Match Archive & JSON Backup -->
    <section class="club-card-elevated">
      <div class="section-heading">
        <div>
          <h2 class="section-title" style="font-size:1.12rem;">${icon("scoreboard",20)} Storico Partite Concluse &amp; Backup</h2>
          <p class="section-desc">Esporta o importa un file JSON per custodire i dati al 100% offline su qualsiasi dispositivo.</p>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-gold" style="min-height:42px; padding:0 14px; font-size:0.86rem;" data-action="reg-export-json">
            ${icon("download",17)} Esporta Backup JSON
          </button>
          <button type="button" class="btn" style="min-height:42px; padding:0 14px; font-size:0.86rem;" data-action="reg-trigger-import">
            ${icon("upload",17)} Importa Backup JSON
          </button>
          <input
            type="file"
            id="backup-file-input"
            accept=".json,application/json"
            style="display:none;"
          />
          ${archive.length>0?`<button type="button" class="btn btn-danger" style="min-height:42px; padding:0 13px; font-size:0.84rem;" data-action="reg-clear-archive">
                  ${icon("trash",16)} Svuota Storico
                </button>`:""}
        </div>
      </div>

      ${archive.length===0?`<div class="club-card" style="padding:16px; text-align:center; color:var(--text-muted); font-size:0.9rem;">
              Nessuna partita archiviata finora. Le partite terminate al Tavolo da Gioco e quelle archiviate dal Segnapunti compariranno qui.
            </div>`:`<div class="hands-table-wrap">
              <table class="hands-table num">
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Modalità</th>
                    <th>Punteggio Finale</th>
                    <th>Vincitore</th>
                    <th style="text-align:right;">Elimina</th>
                  </tr>
                </thead>
                <tbody>
                  ${archive.map(item=>{let isTable=item.source==="tavolo",scoresHtml=Array.isArray(item.scores)?item.scores.map(s=>`<span>${escapeHtml3(s.name)}: <strong>${s.score}</strong></span>`).join(" • "):"—";return`
                      <tr>
                        <td style="white-space:nowrap; font-size:0.82rem; color:var(--text-secondary);">
                          ${escapeHtml3(formatItalianDate(item.completedAt))}
                        </td>
                        <td>
                          <span class="club-badge ${isTable?"badge-gold":""}" style="min-height:26px; padding:2px 9px; font-size:0.74rem;">
                            ${icon(isTable?"cards":"scoreboard",13)}
                            ${escapeHtml3(item.modeLabel||(isTable?"Tavolo IA":"Segnapunti"))}
                          </span>
                          <div style="font-size:0.74rem; color:var(--text-muted); margin-top:3px;">
                            ${item.handsCount||0} smazzate${item.targetScore?` • Ob. ${item.targetScore}`:""}${item.difficulty?` • IA ${escapeHtml3(item.difficulty)}`:""}
                          </div>
                        </td>
                        <td style="font-size:0.88rem;">${scoresHtml}</td>
                        <td>
                          <span style="display:inline-flex; align-items:center; gap:5px; font-weight:700; color:var(--gold);">
                            ${icon("crown",15)} ${escapeHtml3(item.winnerName||"—")}
                          </span>
                        </td>
                        <td style="text-align:right;">
                          <button
                            type="button"
                            class="icon-btn"
                            style="min-width:38px; min-height:38px; padding:0 8px; color:var(--accent-danger);"
                            data-action="reg-delete-archive-item"
                            data-archive-id="${escapeHtml3(item.id)}"
                            title="Rimuovi dallo storico"
                          >
                            ${icon("trash",16)}
                          </button>
                        </td>
                      </tr>`}).join("")}
                </tbody>
              </table>
            </div>`}
    </section>

    <!-- 3. Dedicated Offline iPad Usage Guide -->
    <section class="club-card-elevated" style="border-color:var(--border-gold);">
      <div class="section-heading" style="margin-bottom:10px;">
        <h2 class="section-title" style="font-size:1.12rem;">
          ${icon("tablet",21)} Come usare Burraco Reale offline su iPad
        </h2>
        <span class="club-badge ${storagePersistent?"badge-gold":""}">
          ${icon("info",14)}
          ${storagePersistent?"Memoria locale attiva in questo browser":"Modalità anteprima: usa Esporta JSON per salvare"}
        </span>
      </div>

      <div class="rules-grid">
        <div class="club-card" style="padding:14px;">
          <h3 style="margin:0 0 8px; font-size:0.96rem; color:var(--gold);">1. Apertura dall’app File o Safari</h3>
          <p style="margin:0; font-size:0.88rem; color:var(--text-secondary); line-height:1.5;">
            Copia il file autonomo <strong>Burraco-Reale-iPad.html</strong> su iPad tramite AirDrop, chiavetta USB-C o iCloud Drive e salvalo nell’app <strong>File</strong> (cartella <em>Su questo iPad</em>).
            Toccalo per usarlo subito anche senza Internet, oppure premi il tasto <strong>Condividi &rarr; Apri in Safari</strong> per abilitare il salvataggio automatico continuo tra una sessione e l’altra.
          </p>
        </div>

        <div class="club-card" style="padding:14px;">
          <h3 style="margin:0 0 8px; font-size:0.96rem; color:var(--gold);">2. Icona sulla Schermata Home &amp; Backup JSON</h3>
          <p style="margin:0; font-size:0.88rem; color:var(--text-secondary); line-height:1.5;">
            Quando il file è aperto in <strong>Safari</strong> (o servito localmente), puoi toccare <strong>Condividi &rarr; Aggiungi alla schermata Home</strong> per avere l’icona reale dorata a schermo intero.
            Se usi l’anteprima rapida dell’app File (che azzera la memoria alla chiusura), usa i pulsanti <strong>Esporta Backup JSON</strong> e <strong>Importa Backup JSON</strong> per conservare e ricaricare lo storico partite in un tocco.
          </p>
        </div>
      </div>
    </section>

    <!-- 4. Official Italian FIBur Rules Quick Guide -->
    <section>
      <div class="section-heading">
        <div>
          <h2 class="section-title">${icon("book",21)} Guida Rapida al Regolamento Italiano FIBur</h2>
          <p class="section-desc">Riepilogo ufficiale dei punteggi, dei Burrachi, dei Pozzetti e delle regole di Chiusura.</p>
        </div>
        <button type="button" class="btn btn-gold" style="min-height:42px; padding:0 14px; font-size:0.86rem;" data-action="reg-open-rules-modal">
          ${icon("expand",16)} Leggi a Schermo Intero
        </button>
      </div>

      <div class="rules-grid">
        <!-- Card 1: Card Values & Base Bonuses -->
        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.02rem; display:flex; align-items:center; gap:8px;">
            ${icon("cards",18)} Valore delle Carte &amp; Bonus Base
          </h3>
          <ul class="rule-value-list num">
            <li><span>Jolly (Matta)</span><strong style="color:var(--gold);">30 pt</strong></li>
            <li><span>Pinella ( tutti i 2 )</span><strong style="color:var(--gold);">20 pt</strong></li>
            <li><span>Asso (A)</span><strong>15 pt</strong></li>
            <li><span>Figure e Carte Alte (K, Q, J, 10, 9, 8)</span><strong>10 pt</strong></li>
            <li><span>Carte Basse (7, 6, 5, 4, 3)</span><strong>5 pt</strong></li>
            <li><span>Premio di Chiusura</span><strong class="pts-pos">+100 pt</strong></li>
            <li><span>Penalità Pozzetto non preso</span><strong class="pts-neg">−100 pt</strong></li>
          </ul>
        </div>

        <!-- Card 2: Burraco Types -->
        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.02rem; display:flex; align-items:center; gap:8px;">
            ${icon("crown",18)} Tipi di Burraco (Giochi da 7+ Carte)
          </h3>
          <ul class="rule-value-list">
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Pulito</strong>
                <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">
                  Almeno 7 carte naturali senza Jolly né Pinelle usate come matta. È ammessa la Pinella dello stesso seme nella sua posizione naturale (2) tra Asso/3.
                </div>
              </div>
              <span class="burraco-ribbon is-pulito num" style="flex-shrink:0;">+200 pt</span>
            </li>
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Semipulito</strong>
                <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">
                  Almeno 8 carte contenenti 1 matta in cui siano presenti almeno 7 carte naturali consecutive in scala (matta a un estremo) o 7 carte uguali in combinazione.
                </div>
              </div>
              <span class="burraco-ribbon is-semipulito num" style="flex-shrink:0;">+150 pt</span>
            </li>
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Sporco</strong>
                <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:2px;">
                  7 o più carte realizzate con l’aiuto di 1 matta (Jolly o Pinella) che sostituisce una carta mancante senza raggiungere 7 naturali consecutive.
                </div>
              </div>
              <span class="burraco-ribbon is-sporco num" style="flex-shrink:0;">+100 pt</span>
            </li>
          </ul>
        </div>

        <!-- Card 3: Pozzetto Rules, 3-Player, 5-Player & 6-Player Variants -->
        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.02rem; display:flex; align-items:center; gap:8px;">
            ${icon("layers",18)} Pozzetto e Varianti a 3, 5 e 6 Giocatori
          </h3>
          <div style="display:grid; gap:10px; font-size:0.88rem; color:var(--text-secondary); line-height:1.48;">
            <div>
              <strong style="color:var(--text-primary);">Presa al Volo &amp; In Battuta:</strong>
              chi finisce la mano senza scartare prende il pozzetto <em>al volo</em> e continua il turno; chi finisce scartando l’ultima carta lo prende <em>in battuta</em> e lo gioca al giro seguente.
            </div>
            <div>
              <strong style="color:var(--gold);">3 Giocatori (Normali vs Internazionali):</strong>
              in modalità <em>Normali</em> (pozzi <strong>18 + 11</strong>) il primo prende il pozzo da 18 da Solo e gli altri due fanno coppia col pozzo da 11 (÷ 2); in modalità <em>Internazionali</em> si gioca <strong>Tutti contro Tutti</strong> con <strong>3 pozzetti da 11 carte</strong> e 3 punteggi separati.
            </div>
            <div>
              <strong style="color:var(--gold);">5 Giocatori (3 Mazzi • 18 + 11 + 11) &amp; 6 Giocatori (3 Mazzi • 3 Coppie):</strong>
              a <strong>5 giocatori</strong> il primo prende il pozzo da 18 da Singolo (100%) e gli altri 4 formano 2 Coppie incrociate (÷ 2). A <strong>6 giocatori</strong> si gioca in <strong>3 Coppie fisse incrociate</strong> secondo la seduta al tavolo (<strong>Posti 1-4 · 2-5 · 3-6</strong>) con 3 pozzetti da 11 carte.
            </div>
          </div>
        </div>

        <!-- Card 4: Closure, Normali vs Internazionali & Final 2 Deck Cards -->
        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.02rem; display:flex; align-items:center; gap:8px;">
            ${icon("check",18)} Chiusura: Regole Normali vs Internazionali
          </h3>
          <div style="display:grid; gap:10px; font-size:0.88rem; color:var(--text-secondary); line-height:1.48;">
            <div>
              <strong style="color:var(--text-primary);">Regole Normali (Classiche FIBur • +100 pt • Ob. 2005):</strong>
              richiede Pozzetto preso, almeno <strong>1 Burraco</strong> (7+ carte) in tavola e scarto finale di una carta <strong>naturale</strong> (mai Jolly o Pinella).
            </div>
            <div>
              <strong style="color:var(--gold);">Regole Internazionali (+200 pt • Ob. 3005):</strong>
              premio chiusura di <strong>+200 pt</strong> e traguardo a <strong>3005 pt</strong>; la chiusura è consentita solo avendo preso il Pozzetto e realizzato <strong>almeno 1 Burraco Pulito E almeno 1 Burraco Sporco</strong> (con matta).
            </div>
            <div>
              <strong style="color:var(--text-primary);">Scarto singolo &amp; Ultime 2 Carte del Tallone:</strong>
              chi raccoglie 1 sola carta dagli scarti non può riscartarla nello stesso turno. Le ultime 2 carte del tallone non sono pescabili: dopo la terzultima carta senza chiusura la mano termina.
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>`}function renderRulesQuickModal(isOpen){return isOpen?`
  <div class="modal-backdrop" data-action="reg-close-rules-modal-backdrop">
    <div class="modal-sheet is-wide is-roomy" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2 class="modal-title">${icon("book",22)} Regolamento Italiano FIBur &amp; Internazionale</h2>
        <button type="button" class="icon-btn" data-action="reg-close-rules-modal" aria-label="Chiudi regolamento">
          ${icon("close",20)}
        </button>
      </div>

      <div class="rules-grid">
        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.05rem; display:flex; align-items:center; gap:8px;">
            ${icon("cards",18)} Valore Carte &amp; Bonus Base
          </h3>
          <ul class="rule-value-list num">
            <li><span>Jolly (Matta)</span><strong style="color:var(--gold);">30 pt</strong></li>
            <li><span>Pinella (tutti i 2)</span><strong style="color:var(--gold);">20 pt</strong></li>
            <li><span>Asso (A)</span><strong>15 pt</strong></li>
            <li><span>Figure e Carte Alte (K, Q, J, 10, 9, 8)</span><strong>10 pt</strong></li>
            <li><span>Carte Basse (7, 6, 5, 4, 3)</span><strong>5 pt</strong></li>
            <li><span>Premio di Chiusura (Normali / Internaz.)</span><strong class="pts-pos">+100 / +200 pt</strong></li>
            <li><span>Penalità Pozzetto non preso</span><strong class="pts-neg">−100 pt</strong></li>
          </ul>
        </div>

        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.05rem; display:flex; align-items:center; gap:8px;">
            ${icon("crown",18)} Tipi di Burraco (7+ Carte)
          </h3>
          <ul class="rule-value-list">
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Pulito</strong>
                <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">
                  7+ carte naturali senza Jolly né Pinelle usate come matta (ammessa la Pinella naturale 2 dello stesso seme tra A e 3).
                </div>
              </div>
              <span class="burraco-ribbon is-pulito num" style="flex-shrink:0;">+200 pt</span>
            </li>
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Semipulito</strong>
                <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">
                  8+ carte con 1 matta in cui ci sono almeno 7 carte naturali consecutive (matta a un estremo) o 7 uguali.
                </div>
              </div>
              <span class="burraco-ribbon is-semipulito num" style="flex-shrink:0;">+150 pt</span>
            </li>
            <li style="align-items:flex-start; gap:10px;">
              <div>
                <strong>Burraco Sporco</strong>
                <div style="font-size:0.84rem; color:var(--text-secondary); margin-top:2px;">
                  7+ carte realizzate con 1 matta che sostituisce una carta interna senza 7 naturali consecutive.
                </div>
              </div>
              <span class="burraco-ribbon is-sporco num" style="flex-shrink:0;">+100 pt</span>
            </li>
          </ul>
        </div>

        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.05rem; display:flex; align-items:center; gap:8px;">
            ${icon("layers",18)} Pozzetto, 3, 5 e 6 Giocatori
          </h3>
          <div style="display:grid; gap:10px; font-size:0.9rem; color:var(--text-secondary); line-height:1.5;">
            <div><strong>Al Volo / In Battuta:</strong> senza scartare lo giochi subito; scartando l’ultima carta lo giochi al giro dopo.</div>
            <div><strong>3 Giocatori:</strong> in <em>Normali</em> (18 + 11) Singolo vs Coppia (÷ 2); in <em>Internazionali</em> <strong>Tutti contro Tutti</strong> con <strong>3 pozzetti da 11</strong>.</div>
            <div><strong>5 e 6 Giocatori (3 Mazzi):</strong> a 5 giocatori Singolo (18) vs 2 Coppie (11, ÷ 2); a 6 giocatori <strong>3 Coppie incrociate (1-4, 2-5, 3-6)</strong> con 3 pozzetti da 11.</div>
          </div>
        </div>

        <div class="club-card">
          <h3 style="margin:0 0 10px; font-size:1.05rem; display:flex; align-items:center; gap:8px;">
            ${icon("check",18)} Chiusura Normali vs Internazionali
          </h3>
          <div style="display:grid; gap:10px; font-size:0.9rem; color:var(--text-secondary); line-height:1.5;">
            <div><strong>Normali (+100 pt • Ob. 2005):</strong> Pozzetto preso, almeno 1 Burraco e scarto finale di una carta naturale.</div>
            <div><strong>Internazionali (+200 pt • Ob. 3005):</strong> Pozzetto preso, almeno <strong>1 Burraco Pulito + 1 Burraco Sporco</strong> e scarto finale naturale.</div>
            <div><strong>Tallone finale:</strong> le ultime 2 carte del mazzo non sono pescabili; dopo la terzultima carta senza chiusura la mano termina.</div>
          </div>
        </div>
      </div>

      <div class="modal-footer-actions">
        <button type="button" class="btn btn-gold" style="min-width:160px;" data-action="reg-close-rules-modal">
          ${icon("check",18)} Chiudi Guida
        </button>
      </div>
    </div>
  </div>`:""}function escapeHtml4(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function renderSettingsModal(state2){let settings=state2.settings||{},theme=settings.theme||"smeraldo",soundEnabled2=!!settings.soundEnabled,persistent=isPersistentStorageAvailable(),themes=[{id:"smeraldo",name:"Smeraldo Club",sub:"Panno verde classico"},{id:"avorio",name:"Avorio Chiaro",sub:"Alta luminosità diurna"},{id:"notte",name:"Blu Notte",sub:"Riposante serale"}];return`
  <div class="modal-backdrop" data-action="settings-close-backdrop">
    <div class="modal-sheet is-roomy" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2 class="modal-title">${icon("settings",21)} Impostazioni del Club</h2>
        <button type="button" class="icon-btn" data-action="settings-close" aria-label="Chiudi impostazioni">
          ${icon("close",20)}
        </button>
      </div>

      <div class="field-group">
        <span class="field-label">${icon("palette",15)} Tema Visivo del Tavolo</span>
        <div class="pill-group">
          ${themes.map(t=>`
            <button
              type="button"
              class="pill-option ${theme===t.id?"is-selected":""}"
              data-action="settings-set-theme"
              data-theme="${t.id}"
            >
              <span>${t.name}</span>
              <small>${t.sub}</small>
            </button>`).join("")}
        </div>
      </div>

      <div class="field-group">
        <label class="field-label" for="settings-player-name">Nome Giocatore Predefinito</label>
        <input
          id="settings-player-name"
          type="text"
          class="text-input"
          data-settings-input="playerName"
          value="${escapeHtml4(settings.playerName||"Tu")}"
          maxlength="24"
          placeholder="Es. Marco"
        />
      </div>

      <div class="field-group">
        <span class="field-label">Nomi Scelta Rapida (Giocatori Abituali)</span>
        <div style="display:flex; gap:8px; margin-bottom:8px;">
          <input
            id="settings-add-recent-input"
            type="text"
            class="text-input"
            style="min-height:42px;"
            maxlength="24"
            placeholder="Aggiungi nome amico o squadra..."
          />
          <button type="button" class="btn btn-gold" style="min-height:42px; padding:0 14px; flex-shrink:0;" data-action="settings-add-recent-name">
            ${icon("plus",17)} Aggiungi
          </button>
        </div>
        ${Array.isArray(settings.recentNames)&&settings.recentNames.length>0?`<div class="chips-row">
                ${settings.recentNames.map(name=>`
                  <span class="name-chip-group">
                    <span class="name-chip-main" style="cursor:default;">${escapeHtml4(name)}</span>
                    <button type="button" class="name-chip-del" data-action="remove-recent-name" data-name="${escapeHtml4(name)}" title="Elimina ${escapeHtml4(name)}">×</button>
                  </span>`).join("")}
              </div>`:'<div style="font-size:0.8rem; color:var(--text-muted);">Nessun nome salvato nella scelta rapida.</div>'}
      </div>

      <div class="field-group">
        <span class="field-label">Audio &amp; Opzioni Tavolo</span>
        <div style="display:grid; gap:10px;">
          <div class="club-card" style="padding:12px 14px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-weight:700; font-size:0.94rem;">Suoni Carte, Pozzetto e Accordi Burraco</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">Sintetizzatore audio 100% integrato senza file esterni</div>
            </div>
            <button
              type="button"
              class="toggle-chip ${soundEnabled2?"is-on-gold":""}"
              data-action="settings-toggle-sound"
            >
              ${icon(soundEnabled2?"volumeOn":"volumeOff",17)}
              <span>${soundEnabled2?"Attivo":"Spento"}</span>
            </button>
          </div>

          <div class="club-card" style="padding:12px 14px; display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-weight:700; font-size:0.94rem;">Icona Suggerimento Mossa sul Tavolo</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">Mostra una piccola lampadina discreta nella barra in alto</div>
            </div>
            <button
              type="button"
              class="toggle-chip ${settings.showHints===!0?"is-on-gold":""}"
              data-action="settings-toggle-hints"
            >
              ${icon("hint",17)}
              <span>${settings.showHints===!0?"Visibile":"Nascosta"}</span>
            </button>
          </div>

          <div class="club-card" style="padding:12px 14px; display:flex; flex-direction:column; gap:9px;">
            <div>
              <div style="font-weight:700; font-size:0.94rem;">Vista Tavolo da Gioco</div>
              <div style="font-size:0.78rem; color:var(--text-muted);">Tappeto Reale a colonne verticali con tocco diretto, Bussola oppure Lista Classica</div>
            </div>
            <div class="pill-group">
              <button
                type="button"
                class="pill-option ${(settings.tableViewMode||"tappeto")==="tappeto"?"is-selected":""}"
                data-action="gm-set-table-view"
                data-view="tappeto"
              >
                <span>Tappeto Reale</span>
                <small>Colonne + scarti stesi</small>
              </button>
              <button
                type="button"
                class="pill-option ${settings.tableViewMode==="panoramica"?"is-selected":""}"
                data-action="gm-set-table-view"
                data-view="panoramica"
              >
                <span>Bussola</span>
                <small>Radar + badge</small>
              </button>
              <button
                type="button"
                class="pill-option ${settings.tableViewMode==="standard"?"is-selected":""}"
                data-action="gm-set-table-view"
                data-view="standard"
              >
                <span>Classica</span>
                <small>Righe orizzontali</small>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="club-card" style="padding:13px 15px; background:var(--surface-inset); font-size:0.82rem; color:var(--text-secondary);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:6px;">
          <strong style="color:var(--text-primary);">Burraco Reale v1.9 — Edizione 100% Offline</strong>
          <span class="club-badge num" style="min-height:24px; padding:1px 8px; font-size:0.72rem;">
            ${persistent?"Storage Permanente OK":"Storage in RAM (Backup JSON consigliato)"}
          </span>
        </div>
        <div style="margin-bottom:8px;">
          Funziona interamente sul tuo dispositivo senza connessione di rete, pubblicità o tracciamento. Regolamento ufficiale FIBur.
        </div>
        <div style="padding-top:8px; border-top:1px solid var(--border-subtle); display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap;">
          <span style="color:var(--text-muted); font-size:0.78rem;">Crediti</span>
          <strong style="color:var(--gold); font-size:0.85rem;">Sviluppato da Andrea Zini</strong>
        </div>
      </div>

      <div style="display:flex; justify-content:flex-end; margin-top:18px;">
        <button type="button" class="btn btn-gold" style="min-width:140px;" data-action="settings-close">
          ${icon("check",18)} Fatto
        </button>
      </div>
    </div>
  </div>`}function renderConfirmModal(dialog){return dialog?`
  <div class="modal-backdrop" data-action="confirm-cancel-backdrop">
    <div class="modal-sheet" style="max-width:500px;" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h2 class="modal-title">${icon(dialog.iconName||"info",21)} ${escapeHtml4(dialog.title)}</h2>
        <button type="button" class="icon-btn" data-action="confirm-cancel" aria-label="Annulla">
          ${icon("close",20)}
        </button>
      </div>

      <p style="margin:0 0 18px; font-size:0.94rem; color:var(--text-secondary); line-height:1.5;">
        ${escapeHtml4(dialog.message)}
      </p>

      <div style="display:flex; justify-content:flex-end; gap:9px; flex-wrap:wrap;">
        <button type="button" class="btn btn-ghost" data-action="confirm-cancel">
          ${escapeHtml4(dialog.cancelLabel||"Annulla")}
        </button>
        ${dialog.tertiaryLabel?`<button type="button" class="btn ${dialog.tertiaryDanger?"btn-danger":""}" data-action="confirm-tertiary">
                ${escapeHtml4(dialog.tertiaryLabel)}
              </button>`:""}
        ${dialog.secondaryLabel?`<button type="button" class="btn ${dialog.secondaryDanger?"btn-danger":""}" data-action="confirm-secondary">
                ${escapeHtml4(dialog.secondaryLabel)}
              </button>`:""}
        <button
          type="button"
          class="btn ${dialog.danger?"btn-danger":"btn-gold"}"
          data-action="confirm-accept"
        >
          ${escapeHtml4(dialog.confirmLabel||"Conferma")}
        </button>
      </div>
    </div>
  </div>`:""}function findCandidateNewMelds(hand,allowWildInSmallMelds=!0){let results=[],wilds=hand.filter(c=>isMatta(c)).sort((a,b)=>getCardPoints(a)-getCardPoints(b));for(let suit of SUITS){let bySlot=new Map,aces=[];for(let c of hand)c.isJolly||c.suit!==suit||(c.rank===1?aces.push(c):bySlot.has(c.rank)||bySlot.set(c.rank,c));aces.length>=1&&bySlot.set(1,aces[0]),aces.length>=2?bySlot.set(14,aces[1]):aces.length===1&&bySlot.has(13)&&bySlot.set(14,aces[0]);let s=1;for(;s<=14;){if(!bySlot.has(s)){s++;continue}let runCards=[],usedIds=new Set,e=s;for(;e<=14&&bySlot.has(e)&&!usedIds.has(bySlot.get(e).id);){let card=bySlot.get(e);runCards.push(card),usedIds.add(card.id),e++}if(runCards.length>=3){let solved=validateMeld(runCards);solved&&results.push(solved)}else if(runCards.length===2&&wilds.length>0&&allowWildInSmallMelds){let availWild=wilds.find(w=>!usedIds.has(w.id));if(availWild){let solved=validateMeld([...runCards,availWild]);solved&&results.push(solved)}}s=Math.max(s+1,e)}for(let start=1;start<=12;start++){if(!bySlot.has(start))continue;let bridgeCards=[bySlot.get(start)],usedIds=new Set([bySlot.get(start).id]),gaps=0;for(let pos=start+1;pos<=14;pos++){let c=bySlot.get(pos);if(c&&!usedIds.has(c.id))bridgeCards.push(c),usedIds.add(c.id);else if(gaps+=1,gaps>1)break}if(gaps===1&&bridgeCards.length>=2&&wilds.length>0&&(bridgeCards.length>=3||allowWildInSmallMelds)){let availWild=wilds.find(w=>!usedIds.has(w.id));if(availWild){let solved=validateMeld([...bridgeCards,availWild]);solved&&results.push(solved)}}}}let byRank=new Map;for(let c of hand)isMatta(c)||(byRank.has(c.rank)||byRank.set(c.rank,[]),byRank.get(c.rank).push(c));for(let[,group]of byRank.entries())if(group.length>=3){let solved=validateMeld(group);solved&&results.push(solved)}else if(group.length===2&&wilds.length>0&&allowWildInSmallMelds){let solved=validateMeld([...group,wilds[0]]);solved&&results.push(solved)}return results.sort((a,b)=>a.burracoBonus!==b.burracoBonus?b.burracoBonus-a.burracoBonus:a.wildCount!==b.wildCount?a.wildCount-b.wildCount:a.cards.length!==b.cards.length?b.cards.length-a.cards.length:b.cardPoints-a.cardPoints),results}function shouldAiPickDiscard(match,seat){let pile=match.discardPile;if(pile.length===0)return!1;let player=match.players[seat],team=match.teams[player.teamIndex],isExpert=match.difficulty==="esperto",simulatedHand=[...player.hand,...pile],topCard=pile[pile.length-1],attachableFromPile=0,createsBurraco=!1;for(let m of team.melds)for(let pc of pile){if(isMatta(pc)&&m.burracoType==="pulito")continue;let attached=tryAttachToMeld(m,[pc]);attached&&(attachableFromPile+=1,!m.burracoType&&attached.burracoType&&(createsBurraco=!0))}if(createsBurraco&&pile.length<=7)return!0;let meldsBefore=findCandidateNewMelds(player.hand,!1),meldsAfter=findCandidateNewMelds(simulatedHand,pile.length<=3),beforeCardIds=new Set(meldsBefore.flatMap(m=>m.cards.map(c=>c.id))),newlyPlayableMelds=meldsAfter.filter(m=>m.cards.some(c=>!beforeCardIds.has(c.id)&&pile.some(p=>p.id===c.id))),matteInPile=pile.filter(c=>isMatta(c)).length;if(pile.length<=2&&matteInPile>=1)return!(pile.length===1&&player.hand.length===0);if(pile.length===1)return!!(attachableFromPile>=1||newlyPlayableMelds.length>=1||!isExpert&&!isMatta(topCard)&&player.hand.length>=5&&player.hand.some(c=>!isMatta(c)&&(c.rank===topCard.rank||c.suit===topCard.suit&&Math.abs(c.rank-topCard.rank)===1))&&topCard.rank>=10);if(match.teams.filter(t=>t.index!==team.index).some(oppTeam=>{let oppPlayers=match.players.filter(p=>p.teamIndex===oppTeam.index);return oppTeam.pozzettoTaken&&teamMeetsClosureRequirement(match,oppTeam)&&oppPlayers.some(p=>p.hand.length<=3)})&&pile.length>=4&&!createsBurraco)return!1;let canCloseNow=teamMeetsClosureRequirement(match,team);if(team.pozzettoTaken&&!canCloseNow&&player.hand.length<=3&&pile.length>=2&&pile.length<=8&&(attachableFromPile>0||newlyPlayableMelds.length>0||matteInPile>0))return!0;let playableValue=attachableFromPile*18+newlyPlayableMelds.reduce((acc,m)=>acc+m.cardPoints+m.burracoBonus,0)+matteInPile*35,deadwoodPenalty=pile.length*(isExpert?14:11);return team.pozzettoTaken&&canCloseNow&&player.hand.length<=4&&pile.length>=4&&!createsBurraco?!1:playableValue>deadwoodPenalty&&(attachableFromPile>0||newlyPlayableMelds.length>0||matteInPile>0)}function chooseNextAiPlayAction(match,seat){let player=match.players[seat],team=match.teams[player.teamIndex],isExpert=match.difficulty==="esperto",isIntl=isInternationalRules(match.rulesVariant),bCounts=getTeamBurracoCounts(team.melds),needsSporco=isIntl&&bCounts.puliti>=1&&bCounts.sporchi+bCounts.semipuliti===0,needsPulito=isIntl&&bCounts.puliti===0&&bCounts.sporchi+bCounts.semipuliti>=1;for(let meld of team.melds)for(let card of player.hand){if(isMatta(card)){if(meld.burracoType==="pulito"&&!(needsSporco&&bCounts.puliti>=2))continue;let leavesOneOrZero=player.hand.length<=2;if(needsPulito&&meld.wildCount===0&&meld.cards.length>=5&&(team.pozzettoTaken||!leavesOneOrZero)||isExpert&&!needsSporco&&meld.wildCount===0&&meld.cards.length===6&&!leavesOneOrZero)continue;let minLenForWild=needsSporco?5:6;if(meld.cards.length<minLenForWild&&!leavesOneOrZero)continue}let attached=tryAttachToMeld(meld,[card]);if(attached){let updatedMelds=team.melds.map(m=>m.id===meld.id?attached:m);if(checkPostPlayHandSafety(match,seat,new Set([card.id]),updatedMelds).ok)return{type:"attach",cardIds:[card.id],meldId:meld.id}}}let handWilds=player.hand.filter(c=>isMatta(c));if(handWilds.length>0){let w=handWilds[0];for(let meld of team.melds)if(!(meld.type!=="sequence"||meld.wildCount>0)&&!(needsPulito&&meld.cards.length>=5&&team.pozzettoTaken))for(let nat of player.hand){if(isMatta(nat)||nat.suit!==meld.suit||meld.cards.length+2<6&&player.hand.length>3)continue;let attached=tryAttachToMeld(meld,[w,nat]);if(attached){let updatedMelds=team.melds.map(m=>m.id===meld.id?attached:m);if(checkPostPlayHandSafety(match,seat,new Set([w.id,nat.id]),updatedMelds).ok)return{type:"attach",cardIds:[w.id,nat.id],meldId:meld.id}}}}let allowSmallWildMelds=!isExpert||!team.pozzettoTaken||player.hand.length<=5||!teamMeetsClosureRequirement(match,team),candidates=findCandidateNewMelds(player.hand,allowSmallWildMelds);for(let cand of candidates){let idSet=new Set(cand.cards.map(c=>c.id));if(isExpert&&cand.cards.length===3&&cand.cards.some(c=>c.isJolly)&&player.hand.length>8)continue;let fakeNewMeld={...cand,id:"sim_new"};if(checkPostPlayHandSafety(match,seat,idSet,[...team.melds,fakeNewMeld]).ok)return{type:"meld",cardIds:cand.cards.map(c=>c.id)}}return null}function chooseAiDiscardCard(match,seat){let player=match.players[seat],team=match.teams[player.teamIndex],oppTeams=match.teams.filter(t=>t.index!==team.index),isExpert=match.difficulty==="esperto",legalCards=player.hand.filter(card=>!(match.forbiddenDiscardCardId&&card.id===match.forbiddenDiscardCardId&&player.hand.length>1||player.hand.length===1&&team.pozzettoTaken&&(isMatta(card)||!teamMeetsClosureRequirement(match,team)))),pool=legalCards.length>0?legalCards:player.hand,bestCard=pool[0],lowestKeepScore=1/0,oppNearClose=oppTeams.some(ot=>ot.pozzettoTaken&&teamMeetsClosureRequirement(match,ot));for(let card of pool){let keepScore=0;card.isJolly?keepScore+=1e3:card.rank===2&&(keepScore+=850);for(let other of player.hand)if(!(other.id===card.id||isMatta(other))&&(other.rank===card.rank&&(keepScore+=42),other.suit===card.suit)){let diff=Math.abs(other.rank-card.rank);diff===1?keepScore+=46:diff===2&&(keepScore+=22)}if(isExpert)for(let ot of oppTeams)for(let oppMeld of ot.melds)tryAttachToMeld(oppMeld,[card])&&(keepScore+=oppMeld.cards.length===6?220:85);oppNearClose?keepScore-=getCardPoints(card)*.8:keepScore+=getCardPoints(card)*.3,keepScore<lowestKeepScore&&(lowestKeepScore=keepScore,bestCard=card)}return bestCard}function executeSingleAiStep(match){let seat=match.currentTurnSeat,player=match.players[seat];if(!player||player.isHuman)return{doneTurn:!0,stepType:"none",result:null};if(match.turnPhase==="hand_over"||match.turnPhase==="match_over")return{doneTurn:!0,stepType:"ended",result:null};if(match.turnPhase==="draw")if(shouldAiPickDiscard(match,seat)){let res=drawFromDiscard(match,seat);return{doneTurn:!!res.handEnded,stepType:"draw_discard",result:res}}else{let res=drawFromDeck(match,seat);return{doneTurn:!!res.handEnded,stepType:"draw_deck",result:res}}if(match.turnPhase==="play"){let action=chooseNextAiPlayAction(match,seat);if(action&&action.type==="attach"){let res=attachCardsToMeld(match,seat,action.cardIds,action.meldId);if(res.ok)return{doneTurn:!1,stepType:"attach",result:res}}else if(action&&action.type==="meld"){let res=playNewMeld(match,seat,action.cardIds);if(res.ok)return{doneTurn:!1,stepType:"meld",result:res}}let cardToDiscard=chooseAiDiscardCard(match,seat);if(cardToDiscard){let res=discardCard(match,seat,cardToDiscard.id);if(res.ok)return{doneTurn:!0,stepType:"discard",result:res}}for(let c of player.hand){let res=discardCard(match,seat,c.id);if(res.ok)return{doneTurn:!0,stepType:"discard",result:res}}}return{doneTurn:!0,stepType:"idle",result:null}}function computePlayerHint(match,seat=0){if(!match||match.currentTurnSeat!==seat)return{action:"wait",cardIds:[],meldId:null,message:"Attendi il tuo turno."};if(match.turnPhase==="draw")return shouldAiPickDiscard(match,seat)?{action:"draw_discard",cardIds:[],meldId:null,message:`Suggerimento: Raccogli il Monte degli Scarti (${match.discardPile.length} ${match.discardPile.length===1?"carta":"carte"}) per sviluppare subito un gioco.`}:{action:"draw_deck",cardIds:[],meldId:null,message:"Suggerimento: Pesca 1 carta dal Mazzo coperto."};if(match.turnPhase==="play"){let playAct=chooseNextAiPlayAction(match,seat),player=match.players[seat];if(playAct&&playAct.type==="attach"){let names=player.hand.filter(c=>playAct.cardIds.includes(c.id)).map(c=>getCardFullName(c)).join(" + ");return{action:"attach",cardIds:playAct.cardIds,meldId:playAct.meldId,message:`Suggerimento: Seleziona ${names} e tocca il gioco evidenziato della tua squadra per attaccarla.`}}if(playAct&&playAct.type==="meld"){let names=player.hand.filter(c=>playAct.cardIds.includes(c.id)).map(c=>getCardFullName(c)).join(", ");return{action:"meld",cardIds:playAct.cardIds,meldId:null,message:`Suggerimento: Seleziona ${names} e premi "Cala Nuovo Gioco".`}}let disc=chooseAiDiscardCard(match,seat);if(disc)return{action:"discard",cardIds:[disc.id],meldId:null,message:`Suggerimento: Nessuna calata immediata conveniente. Puoi scartare ${getCardFullName(disc)}.`}}return{action:"none",cardIds:[],meldId:null,message:"Nessun suggerimento disponibile in questo momento."}}var AI_STEP_DELAY_MS=520,state=loadAppState(),uiState={skDraft:createDefaultSetupDraft(state.settings),skHandForm:null,viewingSkSetup:!1,cardSetupDraft:createDefaultCardSetupDraft(state.settings),viewingCardSetup:!1,selectedCardIds:[],justDrawnCardIds:[],justDrawnSettled:!1,activeHint:null,showSettingsModal:!1,showTableHistoryModal:!1,showDiscardModal:!1,showActionLogModal:!1,zoomedMeldFocus:null,showRulesModal:!1,confirmDialog:null,toasts:[]},aiTimerId=null,drawnHighlightTimerId=null,toastSeq=1;function animateFlyingCard(fromRect,toRect,card=null,faceDown=!1){if(!fromRect||!toRect||typeof document>"u"||fromRect.width===0||toRect.width===0)return;let ghost=document.createElement("div");ghost.className="flying-card-ghost",ghost.innerHTML=!card||faceDown?renderCardBack({label:""}):renderPlayingCard(card,{compact:!0,staticCard:!0});let startX=fromRect.left+fromRect.width/2-24,startY=fromRect.top+fromRect.height/2-35,endX=toRect.left+toRect.width/2-24,endY=toRect.top+toRect.height/2-35,dx=endX-startX,dy=endY-startY;if(ghost.style.left=`${Math.round(startX)}px`,ghost.style.top=`${Math.round(startY)}px`,document.body.appendChild(ghost),typeof ghost.animate=="function"){let anim=ghost.animate([{transform:"translate3d(0, 0, 0) scale(0.92) rotate(-4deg)",opacity:.96},{transform:`translate3d(${Math.round(dx*.55)}px, ${Math.round(dy*.55-14)}px, 0) scale(1.08) rotate(2deg)`,opacity:1,offset:.55},{transform:`translate3d(${Math.round(dx)}px, ${Math.round(dy)}px, 0) scale(0.98) rotate(0deg)`,opacity:.88}],{duration:290,easing:"cubic-bezier(0.22, 1, 0.36, 1)",fill:"forwards"});anim.onfinish=()=>ghost.remove()}else setTimeout(()=>ghost.remove(),260)}function settleJustDrawnHighlight(reRender=!1){drawnHighlightTimerId!==null&&(clearTimeout(drawnHighlightTimerId),drawnHighlightTimerId=null),uiState.justDrawnSettled||(uiState.justDrawnSettled=!0,reRender&&renderApp())}function clearJustDrawnHighlight(){drawnHighlightTimerId!==null&&(clearTimeout(drawnHighlightTimerId),drawnHighlightTimerId=null),uiState.justDrawnCardIds=[],uiState.justDrawnSettled=!1,state.activeCardMatch&&(state.activeCardMatch.recentHumanCardIds=[])}function scrollNewlyDrawnCardIntoCenter(smooth=!0){let scrollWrap=document.querySelector(".hand-cards-scroll"),firstNewEl=document.querySelector(".hand-cards-fan .playing-card.is-just-drawn")||document.querySelector(".hand-cards-fan .playing-card.is-recent-drawn");if(!scrollWrap||!firstNewEl)return;let wrapRect=scrollWrap.getBoundingClientRect(),cardRect=firstNewEl.getBoundingClientRect(),targetLeft=scrollWrap.scrollLeft+(cardRect.left-wrapRect.left)-wrapRect.width/2+cardRect.width/2,clamped=Math.max(0,targetLeft);smooth&&typeof scrollWrap.scrollTo=="function"?scrollWrap.scrollTo({left:clamped,behavior:"smooth"}):scrollWrap.scrollLeft=clamped}function flashJustDrawnCards(cards=[]){drawnHighlightTimerId!==null&&(clearTimeout(drawnHighlightTimerId),drawnHighlightTimerId=null);let ids=(Array.isArray(cards)?cards:[]).map(c=>c?.id).filter(Boolean);uiState.justDrawnCardIds=ids,uiState.justDrawnSettled=!1,state.activeCardMatch&&(state.activeCardMatch.recentHumanCardIds=[...ids],saveAppState(state)),ids.length!==0&&(renderApp(),scrollNewlyDrawnCardIntoCenter(!1),requestAnimationFrame(()=>scrollNewlyDrawnCardIntoCenter(!0)),drawnHighlightTimerId=setTimeout(()=>{drawnHighlightTimerId=null,settleJustDrawnHighlight(!0)},2400))}function escapeHtml5(str){return String(str??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function clearAiTimer(){aiTimerId!==null&&(clearTimeout(aiTimerId),aiTimerId=null)}function applyThemeAndEnvironment(){let theme=state.settings?.theme||"smeraldo";document.documentElement.setAttribute("data-theme",theme),setSoundEnabled(state.settings?.soundEnabled!==!1);let inActiveTable=state.activeTab==="gioca"&&!!state.activeCardMatch&&!uiState.viewingCardSetup;document.body.classList.toggle("in-active-table",inActiveTable);let themeMeta=document.querySelector('meta[name="theme-color"]');if(themeMeta){let colorMap={smeraldo:"#0b221a",avorio:"#ece7dc",notte:"#0a1524"};themeMeta.setAttribute("content",colorMap[theme]||"#0b221a")}}function showToast(message,isWarning=!1,durationMs=3400){let id=toastSeq++;uiState.toasts.push({id,message,isWarning}),uiState.toasts.length>3&&uiState.toasts.shift(),renderToasts(),setTimeout(()=>{let idx=uiState.toasts.findIndex(t=>t.id===id);idx!==-1&&(uiState.toasts.splice(idx,1),renderToasts())},durationMs)}function renderToasts(){let toastRoot=document.getElementById("toast-root");toastRoot&&(toastRoot.innerHTML=uiState.toasts.map(t=>`
      <div class="toast-msg ${t.isWarning?"is-warning":""}">
        ${icon(t.isWarning?"info":"crown",17)}
        <span>${escapeHtml5(t.message)}</span>
      </div>`).join(""))}function openConfirmDialog(config){uiState.confirmDialog=config,renderApp()}function captureScrollSnapshot(){let winY=window.scrollY||document.documentElement.scrollTop||0,modals=[];document.querySelectorAll(".modal-sheet").forEach((el,idx)=>{modals.push({idx,id:el.id||"",top:el.scrollTop})});let meldsEl=document.querySelector(".table-melds-area"),handEl=document.querySelector(".hand-cards-scroll");return{winY,modals,meldsTop:meldsEl?meldsEl.scrollTop:0,handLeft:handEl?handEl.scrollLeft:0}}function restoreScrollSnapshot(snap){if(!snap)return;if(snap.winY>0&&window.scrollTo(0,snap.winY),snap.modals&&snap.modals.length>0){let sheets=document.querySelectorAll(".modal-sheet");snap.modals.forEach(m=>{let target=m.id&&document.getElementById(m.id)||sheets[m.idx];target&&m.top>0&&(target.scrollTop=m.top)})}let meldsEl=document.querySelector(".table-melds-area");meldsEl&&snap.meldsTop>0&&(meldsEl.scrollTop=snap.meldsTop);let handEl=document.querySelector(".hand-cards-scroll");handEl&&snap.handLeft>0&&(handEl.scrollLeft=snap.handLeft);let discardSpreadEl=document.querySelector(".discard-spread-scroll");discardSpreadEl&&(discardSpreadEl.scrollLeft=discardSpreadEl.scrollWidth)}function renderApp({preserveScroll=!0}={}){let scrollSnap=preserveScroll?captureScrollSnapshot():null;applyThemeAndEnvironment();let root=document.getElementById("app-root");if(!root)return;let activeTab=state.activeTab||"segnapunti",soundEnabled2=state.settings?.soundEnabled!==!1,inActiveTable=activeTab==="gioca"&&!!state.activeCardMatch&&!uiState.viewingCardSetup,mainContentHtml="";activeTab==="segnapunti"?mainContentHtml=renderSegnapuntiSection(state,uiState):activeTab==="gioca"?mainContentHtml=renderGiocaSection(state,uiState):mainContentHtml=renderRegoleSection(state);let modalsHtml="";uiState.skHandForm&&activeTab==="segnapunti"&&(modalsHtml+=renderSmazzataCalculatorModal(uiState.skHandForm)),inActiveTable&&state.activeCardMatch&&(modalsHtml+=renderCardHandOverModal(state.activeCardMatch),uiState.showTableHistoryModal&&(modalsHtml+=renderTableHistoryModal(state.activeCardMatch)),uiState.showDiscardModal&&(modalsHtml+=renderDiscardInspectorModal(state.activeCardMatch,uiState)),uiState.zoomedMeldFocus&&(modalsHtml+=renderMeldInspectorModal(state.activeCardMatch,uiState)),uiState.showActionLogModal&&(modalsHtml+=renderActionLogModal(state.activeCardMatch,uiState))),uiState.showRulesModal&&(modalsHtml+=renderRulesQuickModal(!0)),uiState.showSettingsModal&&(modalsHtml+=renderSettingsModal(state)),uiState.confirmDialog&&(modalsHtml+=renderConfirmModal(uiState.confirmDialog)),root.innerHTML=`
  <div class="app-shell">
    <header class="app-header">
      <div class="brand-group">
        <div class="brand-crest" aria-hidden="true">${icon("crown",20)}</div>
        <div class="brand-titles">
          <span class="brand-title">Burraco Reale</span>
          <span class="brand-subtitle">Club FIBur • Offline</span>
        </div>
      </div>

      <nav class="top-segmented-nav" aria-label="Sezioni principali">
        <button
          type="button"
          class="seg-nav-btn ${activeTab==="segnapunti"?"is-active":""}"
          data-action="nav-tab"
          data-tab="segnapunti"
        >
          ${icon("scoreboard",18)}
          <span>Segnapunti</span>
        </button>
        <button
          type="button"
          class="seg-nav-btn ${activeTab==="gioca"?"is-active":""}"
          data-action="nav-tab"
          data-tab="gioca"
        >
          ${icon("cards",18)}
          <span>Gioca</span>
        </button>
        <button
          type="button"
          class="seg-nav-btn ${activeTab==="regole"?"is-active":""}"
          data-action="nav-tab"
          data-tab="regole"
        >
          ${icon("book",18)}
          <span>Regole &amp; Storico</span>
        </button>
      </nav>

      <div class="header-actions">
        ${inActiveTable?`<button
                type="button"
                class="icon-btn"
                data-action="nav-tab"
                data-tab="segnapunti"
                title="Passa al Segnapunti (la partita al tavolo resta in pausa)"
              >
                ${icon("scoreboard",18)}
              </button>
              <button
                type="button"
                class="icon-btn"
                data-action="reg-open-rules-modal"
                title="Consulta Regolamento FIBur a schermo intero senza lasciare il tavolo"
              >
                ${icon("book",18)}
              </button>`:""}
        <button
          type="button"
          class="icon-btn ${soundEnabled2?"is-gold":""}"
          data-action="header-toggle-sound"
          aria-label="${soundEnabled2?"Disattiva suoni":"Attiva suoni"}"
          title="${soundEnabled2?"Audio attivo":"Audio disattivato"}"
        >
          ${icon(soundEnabled2?"volumeOn":"volumeOff",19)}
        </button>
        <button
          type="button"
          class="icon-btn"
          data-action="header-open-settings"
          aria-label="Impostazioni"
          title="Impostazioni Tema e Giocatore"
        >
          ${icon("settings",19)}
        </button>
      </div>
    </header>

    <main class="main-container">
      ${mainContentHtml}
    </main>

    <nav class="bottom-nav" aria-label="Navigazione mobile">
      <button
        type="button"
        class="bottom-nav-btn ${activeTab==="segnapunti"?"is-active":""}"
        data-action="nav-tab"
        data-tab="segnapunti"
      >
        ${icon("scoreboard",20)}
        <span>Segnapunti</span>
      </button>
      <button
        type="button"
        class="bottom-nav-btn ${activeTab==="gioca"?"is-active":""}"
        data-action="nav-tab"
        data-tab="gioca"
      >
        ${icon("cards",20)}
        <span>Gioca</span>
      </button>
      <button
        type="button"
        class="bottom-nav-btn ${activeTab==="regole"?"is-active":""}"
        data-action="nav-tab"
        data-tab="regole"
      >
        ${icon("book",20)}
        <span>Regole</span>
      </button>
    </nav>
  </div>
  ${modalsHtml}`,scrollSnap&&restoreScrollSnapshot(scrollSnap)}function syncCardMatchPostStep(match){if(!match)return;let isIntl=isInternationalRules(match.rulesVariant),isDynamic=match.mode==="5p"||match.mode==="3p"&&!isIntl;if((match.turnPhase==="hand_over"||match.turnPhase==="match_over")&&match.lastHandSummary&&!match.lastHandSummary.statsRecorded){match.lastHandSummary.statsRecorded=!0;let humanRes=match.lastHandSummary.teamResults?.find(tr=>tr.memberSeats?.includes(0))||match.lastHandSummary.teamResults?.[0];if(state.stats.cardHandsPlayed=(state.stats.cardHandsPlayed||0)+1,humanRes){state.stats.cardBurrachiPuliti=(state.stats.cardBurrachiPuliti||0)+(humanRes.puliti||0),state.stats.cardBurrachiSemipuliti=(state.stats.cardBurrachiSemipuliti||0)+(humanRes.semipuliti||0),state.stats.cardBurrachiSporchi=(state.stats.cardBurrachiSporchi||0)+(humanRes.sporchi||0);let earnedPts=isDynamic?humanRes.perPlayerPoints:humanRes.totalPoints;(state.stats.cardBestHandScore===null||earnedPts>state.stats.cardBestHandScore)&&(state.stats.cardBestHandScore=earnedPts)}}if(match.turnPhase==="match_over"&&!match.archived){match.archived=!0;let humanTeamIdx=match.players[0]?.teamIndex??0,humanWon=isDynamic?match.winnerSeat===0:match.winnerTeamIndex===humanTeamIdx;state.stats.cardMatchesPlayed=(state.stats.cardMatchesPlayed||0)+1,humanWon&&(state.stats.cardMatchesWon=(state.stats.cardMatchesWon||0)+1);let winnerName=isDynamic?match.players[match.winnerSeat??0]?.name||"—":match.teams[match.winnerTeamIndex??0]?.name||"—",baseModeLabel=match.mode==="6p"?"Tavolo 6 Gioc. (3 Coppie IA)":match.mode==="5p"?"Tavolo 5 Gioc. (3 Mazzi IA)":match.mode==="3p"?isIntl?"Tavolo 3 Gioc. (Tutti vs Tutti IA)":"Tavolo 3 Gioc. (18+11 IA)":match.mode==="2v2"?"Tavolo 2v2 (Coppie IA)":"Tavolo 1v1 (Singolo IA)",modeLabel=isIntl?`${baseModeLabel} · Int.`:baseModeLabel,scores=isDynamic?match.players.map(p=>({name:p.name,score:p.totalScore})):match.teams.map(t=>({name:t.name,score:t.totalScore}));state.archive.unshift({id:`${match.id}_${Date.now()}`,source:"tavolo",completedAt:Date.now(),modeLabel,rulesVariant:match.rulesVariant||"classic",difficulty:match.difficulty,targetScore:match.targetScore,handsCount:match.handHistory.length,winnerName,humanWon,scores}),humanWon?playVictoryFanfare():playBurracoChord("semipulito")}}function scheduleAiIfNeeded(){clearAiTimer();let match=state.activeCardMatch;if(!match||state.activeTab!=="gioca"||uiState.viewingCardSetup||match.turnPhase!=="draw"&&match.turnPhase!=="play")return;let currentPlayer=match.players[match.currentTurnSeat];if(!currentPlayer||currentPlayer.isHuman)return;let expectedMatchId=match.id;aiTimerId=setTimeout(()=>{aiTimerId=null;let liveMatch=state.activeCardMatch;if(!liveMatch||liveMatch.id!==expectedMatchId||state.activeTab!=="gioca"||uiState.viewingCardSetup||liveMatch.turnPhase!=="draw"&&liveMatch.turnPhase!=="play")return;let aiSeatRect=document.querySelector(".seat-pill.is-turn, .compass-seat.is-turn")?.getBoundingClientRect(),deckRect=document.querySelector(".baize-deck-slot .card-back")?.getBoundingClientRect(),discardZoneRect=document.querySelector(".discard-pile-zone")?.getBoundingClientRect(),preTopDiscard=liveMatch.discardPile[liveMatch.discardPile.length-1],step=executeSingleAiStep(liveMatch);if(step.stepType==="draw_deck"?playCardTap(.94):step.stepType==="draw_discard"?playDiscardPick():step.stepType==="meld"||step.stepType==="attach"?step.result?.burracoAchieved?playBurracoChord(step.result.burracoAchieved):step.result?.tookPozzettoAlVolo?playPozzettoSound():playCardTap(1.1):step.stepType==="discard"&&(step.result?.closedHand?liveMatch.turnPhase!=="match_over"&&playBurracoChord("pulito"):step.result?.tookPozzettoInBattuta?playPozzettoSound():playCardTap(.88)),syncCardMatchPostStep(liveMatch),saveAppState(state),renderApp(),step.stepType==="draw_deck")animateFlyingCard(deckRect,aiSeatRect,null,!0);else if(step.stepType==="draw_discard")animateFlyingCard(discardZoneRect,aiSeatRect,preTopDiscard,!1);else if(step.stepType==="discard"){let postTopDiscard=liveMatch.discardPile[liveMatch.discardPile.length-1],discardEls=document.querySelectorAll(".discard-fan .playing-card"),targetRect=discardEls.length>0?discardEls[discardEls.length-1].getBoundingClientRect():document.querySelector(".discard-pile-zone")?.getBoundingClientRect();animateFlyingCard(aiSeatRect,targetRect,postTopDiscard,!1)}else if(step.stepType==="meld"||step.stepType==="attach"){let targetZoneRect=document.querySelector(".meld-zone.is-opp-zone, .meld-zone.is-our-zone")?.getBoundingClientRect();animateFlyingCard(aiSeatRect,targetZoneRect,step.result?.meld?.cards?.[0]||null,!1)}scheduleAiIfNeeded()},AI_STEP_DELAY_MS)}function archiveScorekeeperMatch(sk){if(!sk||sk.hands.length===0)return;let leader=[...sk.entries].sort((a,b)=>b.totalScore-a.totalScore)[0],isIntl=sk.rulesVariant==="international",baseLabel=sk.mode==="2p"?"Segnapunti 2 Giocatori":sk.mode==="3p"?isIntl?"Segnapunti 3 Gioc. (Tutti vs Tutti)":"Segnapunti 3 Giocatori":sk.mode==="5p"?"Segnapunti 5 Giocatori (3 Mazzi)":sk.mode==="6p"?"Segnapunti 6 Giocatori (3 Coppie)":"Segnapunti 4 Giocatori",modeLabel=isIntl?`${baseLabel} · Int.`:baseLabel;state.stats.scorekeeperMatchesCompleted=(state.stats.scorekeeperMatchesCompleted||0)+1,state.archive.unshift({id:`${sk.id}_${Date.now()}`,source:"segnapunti",completedAt:Date.now(),modeLabel,rulesVariant:sk.rulesVariant||"classic",targetScore:sk.targetScore,handsCount:sk.hands.length,winnerName:leader?.name||"—",scores:sk.entries.map(e=>({name:e.name,score:e.totalScore}))})}function fillScorekeeperDraftRecentName(name){let draft=uiState.skDraft,slotsByMode={"2p":["names2p.0","names2p.1"],"3p":["names3p.0","names3p.1","names3p.2"],"5p":["names5p.0","names5p.1","names5p.2","names5p.3","names5p.4"],"6p":["teamNames6p.0","teamNames6p.1","teamNames6p.2","seatNames6p.0","seatNames6p.3","seatNames6p.1","seatNames6p.4","seatNames6p.2","seatNames6p.5"],"4p":["teamNames4p.0","teamNames4p.1","seatNames4p.0","seatNames4p.2","seatNames4p.1","seatNames4p.3"]},validSlots=slotsByMode[draft.mode]||slotsByMode["4p"],key=validSlots.includes(draft.activeInputKey)?draft.activeInputKey:validSlots[0],[arrName,idxStr]=key.split("."),idx=Number(idxStr)||0;Array.isArray(draft[arrName])&&(draft[arrName][idx]=name);let nextPos=(validSlots.indexOf(key)+1)%validSlots.length;draft.activeInputKey=validSlots[nextPos]}function triggerJsonDownload(filename,jsonText){let blob=new Blob([jsonText],{type:"application/json;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url,a.download=filename,document.body.appendChild(a),a.click(),document.body.removeChild(a),setTimeout(()=>URL.revokeObjectURL(url),1500)}function resetCardTableTransientUi(){drawnHighlightTimerId!==null&&(clearTimeout(drawnHighlightTimerId),drawnHighlightTimerId=null),uiState.selectedCardIds=[],uiState.justDrawnCardIds=[],uiState.justDrawnSettled=!0,uiState.activeHint=null,uiState.showTableHistoryModal=!1,uiState.showDiscardModal=!1,uiState.showActionLogModal=!1,uiState.zoomedMeldFocus=null}function startNewScorekeeperFromDraft(){let draft=uiState.skDraft,skMatch=createScorekeeperMatchFromDraft(draft),usedNames=draft.mode==="2p"?draft.names2p:draft.mode==="3p"?draft.names3p:draft.mode==="5p"?draft.names5p:draft.mode==="6p"?[...draft.teamNames6p||[],...draft.seatNames6p||[]]:[...draft.teamNames4p,...draft.seatNames4p];addRecentNames(state,usedNames),state.activeScorekeeper=skMatch,uiState.viewingSkSetup=!1,uiState.skHandForm=null,playCardTap(1.05),saveAppState(state),showToast(skMatch.rulesVariant==="international"?"Tavolo Segnapunti (Regole Internazionali) avviato!":"Tavolo Segnapunti (Regole Normali) avviato!"),renderApp({preserveScroll:!1}),window.scrollTo(0,0)}function startNewCardMatchFromDraft(){clearAiTimer();let draft=uiState.cardSetupDraft,cleanName=(draft.playerName||state.settings.playerName||"Tu").trim()||"Tu";state.settings.playerName=cleanName,state.settings.rulesVariant=draft.rulesVariant==="international"?"international":"classic",addRecentNames(state,[cleanName]),state.activeCardMatch=createNewCardMatch({rulesVariant:state.settings.rulesVariant,mode:draft.mode,difficulty:draft.difficulty,targetScore:draft.targetScore,playerName:cleanName}),resetCardTableTransientUi(),uiState.justDrawnSettled=!1,uiState.viewingCardSetup=!1,playCardTap(1.06),saveAppState(state),renderApp({preserveScroll:!1}),window.scrollTo(0,0),scheduleAiIfNeeded()}function handleActionClick(event){unlockAudioOnGesture();let actionEl=event.target.closest("[data-action]");if(!actionEl)return;let action=actionEl.getAttribute("data-action");if(action&&!(action.endsWith("-backdrop")&&event.target!==actionEl))switch(action){case"nav-tab":{let tab=actionEl.getAttribute("data-tab");tab&&tab!==state.activeTab&&(clearAiTimer(),state.activeTab=tab,uiState.showTableHistoryModal=!1,playUiTap(),saveAppState(state),renderApp({preserveScroll:!1}),window.scrollTo(0,0),scheduleAiIfNeeded());return}case"header-toggle-sound":case"settings-toggle-sound":{state.settings.soundEnabled=!state.settings.soundEnabled,setSoundEnabled(state.settings.soundEnabled),state.settings.soundEnabled&&playUiTap(),saveAppState(state),renderApp();return}case"header-open-settings":{playUiTap(),uiState.showSettingsModal=!0,renderApp();return}case"settings-close":case"settings-close-backdrop":{playUiTap(),uiState.showSettingsModal=!1,saveAppState(state),renderApp();return}case"settings-set-theme":{let theme=actionEl.getAttribute("data-theme");theme&&(state.settings.theme=theme,playUiTap(),saveAppState(state),renderApp());return}case"settings-toggle-hints":{state.settings.showHints=state.settings.showHints!==!0,state.settings.showHints||(uiState.activeHint=null),playUiTap(),saveAppState(state),renderApp();return}case"reg-open-rules-modal":{playUiTap(),uiState.showRulesModal=!0,renderApp();return}case"reg-close-rules-modal":case"reg-close-rules-modal-backdrop":{playUiTap(),uiState.showRulesModal=!1,renderApp();return}case"remove-recent-name":{let name=actionEl.getAttribute("data-name");name&&(removeRecentName(state,name),playUiTap(),saveAppState(state),renderApp());return}case"settings-add-recent-name":{let inputEl=document.getElementById("settings-add-recent-input"),val=inputEl instanceof HTMLInputElement?inputEl.value.trim():"";val&&val.length>=2&&(addRecentNames(state,[val]),playUiTap(),saveAppState(state),renderApp());return}case"confirm-cancel":case"confirm-cancel-backdrop":{playUiTap(),uiState.confirmDialog=null,renderApp();return}case"confirm-accept":{let cb=uiState.confirmDialog?.onConfirm;uiState.confirmDialog=null,typeof cb=="function"&&cb(),renderApp(),scheduleAiIfNeeded();return}case"confirm-secondary":{let cb=uiState.confirmDialog?.onSecondary;uiState.confirmDialog=null,typeof cb=="function"&&cb(),renderApp(),scheduleAiIfNeeded();return}case"confirm-tertiary":{let cb=uiState.confirmDialog?.onTertiary;uiState.confirmDialog=null,typeof cb=="function"&&cb(),renderApp(),scheduleAiIfNeeded();return}case"sk-set-rules":{let rules=actionEl.getAttribute("data-rules")==="international"?"international":"classic";uiState.skDraft.rulesVariant=rules,uiState.skDraft.targetType!=="libero"&&(uiState.skDraft.targetType=rules==="international"?"3005":"2005"),state.settings.rulesVariant=rules,state.activeCardMatch||(uiState.cardSetupDraft.rulesVariant=rules,uiState.cardSetupDraft.targetScore=rules==="international"?3005:2005),playUiTap(),saveAppState(state),renderApp();return}case"sk-set-mode":{let mode=actionEl.getAttribute("data-mode");mode&&(uiState.skDraft.mode=mode,uiState.skDraft.activeInputKey=mode==="2p"?"names2p.0":mode==="3p"?"names3p.0":mode==="5p"?"names5p.0":mode==="6p"?"teamNames6p.0":"teamNames4p.0",playUiTap(),renderApp());return}case"sk-fill-recent":{let name=actionEl.getAttribute("data-name");name&&(fillScorekeeperDraftRecentName(name),playUiTap(),renderApp());return}case"sk-set-target":{let target=actionEl.getAttribute("data-target");target&&(uiState.skDraft.targetType=target,playUiTap(),renderApp());return}case"sk-set-fixed-hands":{let hands=Number(actionEl.getAttribute("data-hands"))||0;uiState.skDraft.fixedHands=hands,playUiTap(),renderApp();return}case"sk-toggle-3p-split":{uiState.skDraft.split3pPair=uiState.skDraft.split3pPair===!1,playUiTap(),renderApp();return}case"sk-start-match":{if(state.activeScorekeeper){playUiTap(),openConfirmDialog({iconName:"pause",title:"Partita Segnapunti già in corso",message:"C’è già un tavolo Segnapunti attivo. Vuoi metterlo da parte tra le «Partite sospese» prima di iniziare la nuova partita, così da non perdere alcun dato?",confirmLabel:"Sospendi Attuale e Inizia",secondaryLabel:"Sostituisci senza salvare",secondaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{suspendActiveScorekeeper(state),startNewScorekeeperFromDraft()},onSecondary:()=>{state.activeScorekeeper=null,startNewScorekeeperFromDraft()}});return}startNewScorekeeperFromDraft();return}case"sk-suspend-match":{if(!state.activeScorekeeper)return;suspendActiveScorekeeper(state),uiState.viewingSkSetup=!1,uiState.skHandForm=null,uiState.skDraft=createDefaultSetupDraft(state.settings),playCardTap(.98),saveAppState(state),showToast("Partita Segnapunti messa da parte in «Partite sospese»."),renderApp({preserveScroll:!1}),window.scrollTo(0,0);return}case"sk-back-to-active":{if(!state.activeScorekeeper)return;uiState.viewingSkSetup=!1,playUiTap(),renderApp({preserveScroll:!1}),window.scrollTo(0,0);return}case"sk-resume-suspended":{let suspendedId=actionEl.getAttribute("data-suspended-id");if(!suspendedId)return;if(state.activeScorekeeper){playUiTap(),openConfirmDialog({iconName:"pause",title:"Riprendi Partita Sospesa",message:"C’è già una partita Segnapunti attiva. Vuoi salvare automaticamente quella attuale tra le «Partite sospese» prima di riprendere la partita selezionata?",confirmLabel:"Sospendi Attuale e Riprendi",secondaryLabel:"Sostituisci senza salvare",secondaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{resumeSuspendedScorekeeper(state,suspendedId,{suspendCurrent:!0}),uiState.viewingSkSetup=!1,uiState.skHandForm=null,playCardTap(1.04),saveAppState(state),showToast("Partita ripresa (quella precedente è ora tra le sospese).")},onSecondary:()=>{resumeSuspendedScorekeeper(state,suspendedId,{suspendCurrent:!1}),uiState.viewingSkSetup=!1,uiState.skHandForm=null,playCardTap(1.04),saveAppState(state),showToast("Partita Segnapunti ripresa.")}});return}resumeSuspendedScorekeeper(state,suspendedId,{suspendCurrent:!1})&&(uiState.viewingSkSetup=!1,uiState.skHandForm=null,playCardTap(1.04),saveAppState(state),showToast("Partita Segnapunti ripresa!"),renderApp({preserveScroll:!1}),window.scrollTo(0,0));return}case"sk-delete-suspended":{let suspendedId=actionEl.getAttribute("data-suspended-id");if(!suspendedId)return;let target=(state.suspendedScorekeeper||[]).find(m=>m.id===suspendedId);if(!target)return;let label=(target.entries||[]).map(e=>e.name).join(" vs ");playUiTap(),openConfirmDialog({iconName:"trash",title:"Elimina Partita Sospesa",message:`Confermi di voler eliminare definitivamente la partita sospesa${label?` (${label})`:""}?`,confirmLabel:"Elimina",cancelLabel:"Annulla",danger:!0,onConfirm:()=>{deleteSuspendedScorekeeper(state,suspendedId),playUiTap(),saveAppState(state),showToast("Partita sospesa eliminata.")}});return}case"sk-cycle-dealer":{let sk=state.activeScorekeeper;if(!sk)return;sk.dealerIndex=(sk.dealerIndex+1)%sk.dealerOrder.length;let currentDealer=sk.dealerOrder[sk.dealerIndex];playUiTap(),saveAppState(state),showToast(`Mazziere attuale: ${currentDealer}`),renderApp();return}case"sk-finish-or-reset":{let sk=state.activeScorekeeper;if(!sk)return;playUiTap(),sk.hands.length>0?openConfirmDialog({iconName:"scoreboard",title:"Sospendi, Archivia o Chiudi Tavolo",message:"Vuoi mettere da parte questa partita tra le «Partite sospese» per iniziarne una nuova e riprenderla più avanti, salvarla nello Storico come conclusa, oppure chiuderla senza salvare?",confirmLabel:"Sospendi e Nuova",secondaryLabel:"Archivia nello Storico",tertiaryLabel:"Chiudi senza salvare",tertiaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{suspendActiveScorekeeper(state),uiState.viewingSkSetup=!1,uiState.skDraft=createDefaultSetupDraft(state.settings),playCardTap(1),saveAppState(state),showToast("Partita messa da parte in «Partite sospese».")},onSecondary:()=>{archiveScorekeeperMatch(sk),state.activeScorekeeper=null,uiState.viewingSkSetup=!1,uiState.skDraft=createDefaultSetupDraft(state.settings),playCardTap(1),saveAppState(state),showToast("Partita salvata nello Storico.")},onTertiary:()=>{state.activeScorekeeper=null,uiState.viewingSkSetup=!1,uiState.skDraft=createDefaultSetupDraft(state.settings),playUiTap(),saveAppState(state)}}):openConfirmDialog({iconName:"refresh",title:"Sospendi o Chiudi Tavolo Segnapunti",message:"Nessuna smazzata ancora registrata. Vuoi mettere da parte questo tavolo tra le «Partite sospese» o tornare alla configurazione?",confirmLabel:"Sospendi e Nuova",secondaryLabel:"Chiudi senza salvare",secondaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{suspendActiveScorekeeper(state),uiState.viewingSkSetup=!1,uiState.skDraft=createDefaultSetupDraft(state.settings),playCardTap(.98),saveAppState(state),showToast("Tavolo messo da parte in «Partite sospese».")},onSecondary:()=>{state.activeScorekeeper=null,uiState.viewingSkSetup=!1,uiState.skDraft=createDefaultSetupDraft(state.settings),playUiTap(),saveAppState(state)}});return}case"sk-archive-victory":{let sk=state.activeScorekeeper;if(!sk)return;archiveScorekeeperMatch(sk),state.activeScorekeeper=null,uiState.skDraft=createDefaultSetupDraft(state.settings),playVictoryFanfare(),saveAppState(state),showToast("Vittoria archiviata nello Storico del Club!"),renderApp();return}case"sk-open-new-hand":{let sk=state.activeScorekeeper;if(!sk)return;let prefMode=state.settings?.skEntryMode||"fast";uiState.skHandForm=createSmazzataFormDraft(sk,null,prefMode),playUiTap(),renderApp();return}case"sk-toggle-hand-detail":{let sk=state.activeScorekeeper,handId=actionEl.getAttribute("data-hand-id");if(!sk||!handId)return;sk.expandedHandId=sk.expandedHandId===handId?null:handId,playUiTap(),saveAppState(state),renderApp();return}case"sk-edit-hand":{let sk=state.activeScorekeeper,handId=actionEl.getAttribute("data-hand-id");if(!sk||!handId)return;let existing=sk.hands.find(h=>h.id===handId);if(existing){let prefMode=state.settings?.skEntryMode||"fast";uiState.skHandForm=createSmazzataFormDraft(sk,existing,prefMode),playUiTap(),renderApp()}return}case"sk-delete-hand":{let sk=state.activeScorekeeper,handId=actionEl.getAttribute("data-hand-id");if(!sk||!handId)return;let existing=sk.hands.find(h=>h.id===handId);if(!existing)return;playUiTap(),openConfirmDialog({iconName:"trash",title:`Elimina Smazzata #${existing.number}`,message:"Confermi di voler eliminare questa smazzata e ricalcolare i punteggi totali?",confirmLabel:"Elimina Smazzata",cancelLabel:"Annulla",danger:!0,onConfirm:()=>{sk.hands=sk.hands.filter(h=>h.id!==handId),recomputeScorekeeperTotals(sk),playUiTap(),saveAppState(state),showToast(`Smazzata #${existing.number} eliminata.`)}});return}case"sk-cancel-hand-modal":case"sk-close-modal-backdrop":{uiState.skHandForm=null,playUiTap(),renderApp();return}case"sk-calc-toggle-close":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx"));if(!form||!form.items[idx])return;let nextVal=!form.items[idx].closed;form.items.forEach((it,i)=>{it.closed=i===idx?nextVal:!1}),playUiTap(),renderApp();return}case"sk-calc-toggle-pozzetto":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx"));if(!form||!form.items[idx])return;form.items[idx].missedPozzetto=!form.items[idx].missedPozzetto,playUiTap(),renderApp();return}case"sk-calc-step":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),field=actionEl.getAttribute("data-field"),delta=Number(actionEl.getAttribute("data-delta"))||0;if(!form||!form.items[idx]||!field)return;form.items[idx][field]=Math.max(0,(Number(form.items[idx][field])||0)+delta),playUiTap(),renderApp();return}case"sk-toggle-tap-calc":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),target=actionEl.getAttribute("data-target");if(!form||!form.items[idx]||!target)return;form.items[idx].openTapCalc=form.items[idx].openTapCalc===target?null:target,playUiTap(),renderApp();return}case"sk-tap-card":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),target=actionEl.getAttribute("data-target"),tier=actionEl.getAttribute("data-tier"),delta=Number(actionEl.getAttribute("data-delta"))||0;if(!form||!form.items[idx]||!target||!tier)return;let counts=form.items[idx].tapCounts[target];counts[tier]=Math.max(0,(counts[tier]||0)+delta);let ptsField=target==="table"?"tablePoints":"handPoints";form.items[idx][ptsField]=calculateCardTapSum(counts),playUiTap(),renderApp();return}case"sk-reset-tap-calc":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),target=actionEl.getAttribute("data-target");if(!form||!form.items[idx]||!target)return;form.items[idx].tapCounts[target]={jolly:0,pinelle:0,assi:0,figure:0,basse:0};let ptsField=target==="table"?"tablePoints":"handPoints";form.items[idx][ptsField]=0,playUiTap(),renderApp();return}case"sk-set-entry-mode":{let form=uiState.skHandForm,mode=actionEl.getAttribute("data-entry-mode");if(!form||!mode)return;setSmazzataFormEntryMode(form,mode),state.settings.skEntryMode=mode,saveAppState(state),playUiTap(),renderApp();return}case"sk-fast-add-base":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),delta=Number(actionEl.getAttribute("data-delta"))||0;if(!form||!form.items[idx])return;let cur=Math.trunc(Number(form.items[idx].baseInput)||0);form.items[idx].baseInput=cur+delta,playUiTap(),renderApp();return}case"sk-fast-clear-field":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),field=actionEl.getAttribute("data-field");if(!form||!form.items[idx]||!field)return;form.items[idx][field]="",playUiTap(),renderApp();return}case"sk-fast-flip-sign":{let form=uiState.skHandForm,idx=Number(actionEl.getAttribute("data-idx")),field=actionEl.getAttribute("data-field");if(!form||!form.items[idx]||!field)return;let cur=Math.trunc(Number(form.items[idx][field])||0);if(cur!==0)form.items[idx][field]=-cur;else{let inputEl=document.querySelector(`[data-sk-fast-input="${idx}.${field}"]`);if(inputEl instanceof HTMLInputElement){inputEl.value=inputEl.value.startsWith("-")?"":"-",inputEl.focus();return}}playUiTap(),renderApp();return}case"sk-3p-set-solo":{let sk=state.activeScorekeeper,form=uiState.skHandForm,seat=Number(actionEl.getAttribute("data-seat"));if(!sk||!form||!form.isThreePlayer||Number.isNaN(seat))return;form.soloSeat=seat,refreshThreePlayerFormLabels(form,sk.entries),playUiTap(),renderApp();return}case"sk-3p-toggle-form-split":{let sk=state.activeScorekeeper,form=uiState.skHandForm;if(!sk||!form||!form.isThreePlayer)return;form.splitPair=form.splitPair===!1,sk.split3pPair=form.splitPair,refreshThreePlayerFormLabels(form,sk.entries),playUiTap(),saveAppState(state),renderApp();return}case"sk-5p-set-solo":{let sk=state.activeScorekeeper,form=uiState.skHandForm,seat=Number(actionEl.getAttribute("data-seat"));if(!sk||!form||!form.isFivePlayer||Number.isNaN(seat))return;form.soloSeat=seat,refreshFivePlayerFormLabels(form,sk.entries),playUiTap(),renderApp();return}case"sk-5p-set-pairmode":{let sk=state.activeScorekeeper,form=uiState.skHandForm,pairMode=actionEl.getAttribute("data-pairmode");if(!sk||!form||!form.isFivePlayer||!pairMode)return;form.pairMode=pairMode,refreshFivePlayerFormLabels(form,sk.entries),playUiTap(),renderApp();return}case"sk-save-hand":{let sk=state.activeScorekeeper,form=uiState.skHandForm;if(!sk||!form)return;if(form.entryMode==="detailed"){for(let item of form.items)if(item.closed){let check=validateClosureRequirements({rulesVariant:form.rulesVariant||sk.rulesVariant||"classic",pozzettoTaken:!item.missedPozzetto,puliti:item.puliti,semipuliti:item.semipuliti,sporchi:item.sporchi});if(!check.ok){playWarningTone(),showToast(`${item.entryName}: ${check.reason}`,!0,4400);return}}}let results=[],threePlayerMeta=null,fivePlayerMeta=null,burrachiAdded=0;if(form.isThreePlayer&&sk.mode==="3p"){refreshThreePlayerFormLabels(form,sk.entries);let formations=form.items.map((item,fIdx)=>{let calc=calculateTeamHandScore(item),perPlayerPoints=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,labelPrefix=fIdx===0?"Solo":"Coppia";return burrachiAdded+=(calc.puliti||0)+(calc.semipuliti||0)+(calc.sporchi||0),{title:`${labelPrefix} (${item.entryName})`,memberSeats:[...item.memberSeats],isPair:item.isPair,perPlayerPoints,...calc}});threePlayerMeta={soloSeat:form.soloSeat,splitPair:form.splitPair!==!1,formations},results=sk.entries.map((_,seatIdx)=>{let fIdx=formations.findIndex(f2=>f2.memberSeats.includes(seatIdx)),f=formations[fIdx>=0?fIdx:0],roleShort=fIdx===0?"SOLO (18)":"Coppia";return{...f,totalPoints:f.perPlayerPoints,teamTotalPoints:f.totalPoints,roleShort,runningTotal:0}})}else if(form.isFivePlayer&&sk.mode==="5p"){refreshFivePlayerFormLabels(form,sk.entries);let formations=form.items.map((item,fIdx)=>{let calc=calculateTeamHandScore(item),perPlayerPoints=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,labelPrefix=fIdx===0?"Singolo":fIdx===1?"Coppia A":"Coppia B";return burrachiAdded+=(calc.puliti||0)+(calc.semipuliti||0)+(calc.sporchi||0),{title:`${labelPrefix} (${item.entryName})`,memberSeats:[...item.memberSeats],isPair:item.isPair,perPlayerPoints,...calc}});fivePlayerMeta={soloSeat:form.soloSeat,pairMode:form.pairMode,formations},results=sk.entries.map((_,seatIdx)=>{let fIdx=formations.findIndex(f2=>f2.memberSeats.includes(seatIdx)),f=formations[fIdx>=0?fIdx:0],roleShort=fIdx===0?"Singolo (18)":fIdx===1?"Coppia A":"Coppia B";return{...f,totalPoints:f.perPlayerPoints,teamTotalPoints:f.totalPoints,roleShort,runningTotal:0}})}else results=form.items.map(item=>{let calc=calculateTeamHandScore(item);return burrachiAdded+=(calc.puliti||0)+(calc.semipuliti||0)+(calc.sporchi||0),{...calc,runningTotal:0}});if(form.editingHandId){let existing=sk.hands.find(h=>h.id===form.editingHandId);existing&&(existing.entryMode=form.entryMode,existing.results=results,threePlayerMeta&&(existing.threePlayerMeta=threePlayerMeta),fivePlayerMeta&&(existing.fivePlayerMeta=fivePlayerMeta)),recomputeScorekeeperTotals(sk),playCardTap(1.05),showToast(`Smazzata #${form.handNumber} aggiornata.`)}else{let dealerName=sk.dealerOrder[sk.dealerIndex%sk.dealerOrder.length]||"";sk.hands.push({id:`hand_${Date.now()}`,number:sk.hands.length+1,createdAt:Date.now(),entryMode:form.entryMode,dealerName,results,...threePlayerMeta?{threePlayerMeta}:{},...fivePlayerMeta?{fivePlayerMeta}:{}}),sk.dealerIndex=(sk.dealerIndex+1)%sk.dealerOrder.length,recomputeScorekeeperTotals(sk),state.stats.scorekeeperHandsRecorded=(state.stats.scorekeeperHandsRecorded||0)+1;for(let r of results)(state.stats.scorekeeperBestHandScore===null||r.totalPoints>state.stats.scorekeeperBestHandScore)&&(state.stats.scorekeeperBestHandScore=r.totalPoints);state.stats.scorekeeperBurrachiTotal=(state.stats.scorekeeperBurrachiTotal||0)+burrachiAdded;let winner=checkScorekeeperVictory(sk);winner?(playVictoryFanfare(),showToast(`${winner.name} ha raggiunto l’obiettivo con ${winner.totalScore} pt!`)):burrachiAdded>0?(playBurracoChord("pulito"),showToast(`Smazzata #${sk.hands.length} registrata.`)):(playCardTap(1.08),showToast(`Smazzata #${sk.hands.length} registrata.`))}uiState.skHandForm=null,saveAppState(state),renderApp();return}case"gm-set-rules":{let rules=actionEl.getAttribute("data-rules")==="international"?"international":"classic";uiState.cardSetupDraft.rulesVariant=rules,uiState.cardSetupDraft.targetScore=rules==="international"?3005:2005,state.settings.rulesVariant=rules,state.activeScorekeeper||(uiState.skDraft.rulesVariant=rules,uiState.skDraft.targetType!=="libero"&&(uiState.skDraft.targetType=rules==="international"?"3005":"2005")),playUiTap(),saveAppState(state),renderApp();return}case"gm-set-mode":{let mode=actionEl.getAttribute("data-mode");mode&&(uiState.cardSetupDraft.mode=mode,playUiTap(),renderApp());return}case"gm-set-difficulty":{let diff=actionEl.getAttribute("data-difficulty");diff&&(uiState.cardSetupDraft.difficulty=diff,playUiTap(),renderApp());return}case"gm-set-target":{let target=Number(actionEl.getAttribute("data-target"))||2005;uiState.cardSetupDraft.targetScore=target,playUiTap(),renderApp();return}case"gm-fill-name":{let name=actionEl.getAttribute("data-name");name&&(uiState.cardSetupDraft.playerName=name,playUiTap(),renderApp());return}case"gm-start-match":{if(state.activeCardMatch&&state.activeCardMatch.turnPhase!=="match_over"){clearAiTimer(),playUiTap(),openConfirmDialog({iconName:"pause",title:"Partita contro l’IA già in corso",message:"Hai già una partita al Tavolo non ancora conclusa. Vuoi metterla da parte nelle «Partite sospese» prima di iniziare la nuova partita, così da poterla riprendere più avanti?",confirmLabel:"Sospendi Attuale e Inizia",secondaryLabel:"Sostituisci senza salvare",secondaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{suspendActiveCardMatch(state),startNewCardMatchFromDraft(),showToast("Partita precedente salvata in «Partite sospese».")},onSecondary:()=>{state.activeCardMatch=null,startNewCardMatchFromDraft()}});return}startNewCardMatchFromDraft();return}case"gm-suspend-match":{let match=state.activeCardMatch;if(!match||match.turnPhase==="match_over")return;clearAiTimer(),resetCardTableTransientUi(),suspendActiveCardMatch(state),uiState.viewingCardSetup=!1,uiState.cardSetupDraft=createDefaultCardSetupDraft(state.settings),playCardTap(.98),saveAppState(state),showToast("Partita al Tavolo messa da parte in «Partite sospese»."),renderApp({preserveScroll:!1}),window.scrollTo(0,0);return}case"gm-back-to-active":{if(!state.activeCardMatch)return;uiState.viewingCardSetup=!1,playUiTap(),renderApp({preserveScroll:!1}),window.scrollTo(0,0),scheduleAiIfNeeded();return}case"gm-resume-suspended":{let suspendedId=actionEl.getAttribute("data-suspended-id");if(!suspendedId)return;if(state.activeCardMatch&&state.activeCardMatch.turnPhase!=="match_over"){clearAiTimer(),playUiTap(),openConfirmDialog({iconName:"pause",title:"Riprendi Partita Sospesa al Tavolo",message:"C’è già un’altra partita contro l’IA in corso. Vuoi metterla da parte automaticamente nelle «Partite sospese» prima di riprendere questa?",confirmLabel:"Sospendi Attuale e Riprendi",secondaryLabel:"Sostituisci senza salvare",secondaryDanger:!0,cancelLabel:"Annulla",onConfirm:()=>{clearAiTimer(),resetCardTableTransientUi(),resumeSuspendedCardMatch(state,suspendedId,{suspendCurrent:!0}),uiState.viewingCardSetup=!1,syncCardMatchPostStep(state.activeCardMatch),playCardTap(1.04),saveAppState(state),showToast("Partita ripresa (quella precedente è ora tra le sospese).")},onSecondary:()=>{clearAiTimer(),resetCardTableTransientUi(),resumeSuspendedCardMatch(state,suspendedId,{suspendCurrent:!1}),uiState.viewingCardSetup=!1,syncCardMatchPostStep(state.activeCardMatch),playCardTap(1.04),saveAppState(state),showToast("Partita al Tavolo ripresa!")}});return}clearAiTimer(),resetCardTableTransientUi();let resumed=resumeSuspendedCardMatch(state,suspendedId,{suspendCurrent:!1});resumed&&(uiState.viewingCardSetup=!1,syncCardMatchPostStep(resumed),playCardTap(1.04),saveAppState(state),showToast("Partita al Tavolo ripresa esattamente da dove era rimasta!"),renderApp({preserveScroll:!1}),scheduleAiIfNeeded());return}case"gm-delete-suspended":{let suspendedId=actionEl.getAttribute("data-suspended-id");if(!suspendedId)return;let target=(state.suspendedCardMatches||[]).find(m=>m.id===suspendedId);if(!target)return;playUiTap(),openConfirmDialog({iconName:"trash",title:"Elimina Partita Sospesa al Tavolo",message:`Confermi di voler eliminare definitivamente questa partita sospesa (Smazzata #${target.handNumber||1})?`,confirmLabel:"Elimina",cancelLabel:"Annulla",danger:!0,onConfirm:()=>{deleteSuspendedCardMatch(state,suspendedId),playUiTap(),saveAppState(state),showToast("Partita sospesa eliminata.")}});return}case"gm-toggle-table-view":{let cur=state.settings.tableViewMode||"tappeto",next=cur==="tappeto"?"panoramica":cur==="panoramica"?"standard":"tappeto";state.settings.tableViewMode=next,playUiTap(),saveAppState(state),showToast(next==="tappeto"?"Vista Tappeto Reale attiva: colonne verticali, scarti stesi e tocco diretto sul campo.":next==="panoramica"?"Vista Panoramica Bussola attiva: radar completo del tavolo.":"Vista Lista Classica attiva."),renderApp();return}case"gm-set-table-view":{let mode=actionEl.getAttribute("data-view");(mode==="tappeto"||mode==="panoramica"||mode==="standard")&&(state.settings.tableViewMode=mode,playUiTap(),saveAppState(state),renderApp());return}case"gm-open-action-log":{if(!state.activeCardMatch)return;playUiTap(),uiState.showActionLogModal=!0,renderApp();return}case"gm-close-action-log":case"gm-close-action-log-backdrop":{playUiTap(),uiState.showActionLogModal=!1,renderApp();return}case"gm-open-discards":{if(!state.activeCardMatch)return;playUiTap(),uiState.showDiscardModal=!0,renderApp();return}case"gm-close-discards":case"gm-close-discards-backdrop":{playUiTap(),uiState.showDiscardModal=!1,renderApp();return}case"gm-open-meld-detail":{let match=state.activeCardMatch,meldId=actionEl.getAttribute("data-meld-id");if(!match||!meldId)return;playUiTap(),uiState.zoomedMeldFocus={meldId},renderApp();return}case"gm-open-melds-zoom":{let match=state.activeCardMatch,tIdx=Number(actionEl.getAttribute("data-team-index"));if(!match||Number.isNaN(tIdx))return;playUiTap(),uiState.zoomedMeldFocus={teamIndex:tIdx},renderApp();return}case"gm-close-melds-zoom":case"gm-close-melds-zoom-backdrop":{playUiTap(),uiState.zoomedMeldFocus=null,renderApp();return}case"gm-toggle-card":{let match=state.activeCardMatch,cardId=actionEl.getAttribute("data-card-id");if(!match||!cardId)return;let idx=uiState.selectedCardIds.indexOf(cardId);if(!uiState.justDrawnSettled&&(uiState.justDrawnCardIds.includes(cardId)||Array.isArray(match.recentHumanCardIds)&&match.recentHumanCardIds.includes(cardId))&&idx===-1){settleJustDrawnHighlight(!1),playCardTap(.92),uiState.activeHint=null,renderApp();return}settleJustDrawnHighlight(!1),idx>=0?(uiState.selectedCardIds.splice(idx,1),playCardTap(.92)):(uiState.selectedCardIds.push(cardId),playCardTap(1.12)),uiState.activeHint=null,renderApp();return}case"gm-focus-drawn":{if(playUiTap(),!uiState.justDrawnSettled){settleJustDrawnHighlight(!0);return}uiState.justDrawnSettled=!1,renderApp(),scrollNewlyDrawnCardIntoCenter(!0),drawnHighlightTimerId!==null&&clearTimeout(drawnHighlightTimerId),drawnHighlightTimerId=setTimeout(()=>{drawnHighlightTimerId=null,settleJustDrawnHighlight(!0)},2e3);return}case"gm-clear-selection":{uiState.selectedCardIds=[],settleJustDrawnHighlight(!1),uiState.activeHint=null,playUiTap(),renderApp();return}case"gm-draw-deck":{let match=state.activeCardMatch;if(!match)return;let res=drawFromDeck(match,0);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],uiState.activeHint=null,uiState.showDiscardModal=!1;let srcRect=document.querySelector('[data-action="gm-draw-deck"]')?.getBoundingClientRect();playCardTap(.98),syncCardMatchPostStep(match),saveAppState(state),flashJustDrawnCards(res.drawnCards||[]),animateFlyingCard(srcRect,document.querySelector(".hand-cards-fan .playing-card.is-just-drawn")?.getBoundingClientRect(),res.drawnCards?.[0]);return}case"gm-draw-discard":{let match=state.activeCardMatch;if(!match)return;let srcRect=document.querySelector(".discard-pile-zone")?.getBoundingClientRect(),topCard=match.discardPile[match.discardPile.length-1],res=drawFromDiscard(match,0);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],uiState.activeHint=null,uiState.showDiscardModal=!1,playDiscardPick(),saveAppState(state),flashJustDrawnCards(res.drawnCards||[]),animateFlyingCard(srcRect,document.querySelector(".hand-cards-fan .playing-card.is-just-drawn")?.getBoundingClientRect(),topCard);return}case"gm-drop-new-meld":case"gm-play-meld":{let match=state.activeCardMatch;if(!match)return;let srcRect=document.querySelector(".hand-cards-fan .playing-card.is-selected")?.getBoundingClientRect(),sampleCard=match.players[0]?.hand?.find(c=>c.id===uiState.selectedCardIds[0]),res=playNewMeld(match,0,uiState.selectedCardIds);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],clearJustDrawnHighlight(),uiState.activeHint=null,res.burracoAchieved?(playBurracoChord(res.burracoAchieved),showToast(`Burraco ${res.burracoAchieved.toUpperCase()} realizzato!`)):res.tookPozzettoAlVolo?(playPozzettoSound(),showToast("Pozzetto preso al volo! Continua il tuo turno.")):playCardTap(1.14),saveAppState(state),renderApp(),animateFlyingCard(srcRect,document.querySelector(".meld-zone.is-our-zone")?.getBoundingClientRect(),sampleCard);return}case"gm-attach-meld":{let match=state.activeCardMatch,meldId=actionEl.getAttribute("data-meld-id");if(!match||!meldId)return;let srcRect=document.querySelector(".hand-cards-fan .playing-card.is-selected")?.getBoundingClientRect(),sampleCard=match.players[0]?.hand?.find(c=>c.id===uiState.selectedCardIds[0]),res=attachCardsToMeld(match,0,uiState.selectedCardIds,meldId);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],clearJustDrawnHighlight(),uiState.activeHint=null,res.burracoAchieved?(playBurracoChord(res.burracoAchieved),showToast(`Burraco ${res.burracoAchieved.toUpperCase()} completato!`)):res.tookPozzettoAlVolo?(playPozzettoSound(),showToast("Pozzetto preso al volo! Continua il tuo turno.")):playCardTap(1.15),saveAppState(state),renderApp(),animateFlyingCard(srcRect,document.querySelector(`[data-meld-id="${meldId}"]`)?.getBoundingClientRect(),sampleCard);return}case"gm-flip-wild":{let match=state.activeCardMatch,meldId=actionEl.getAttribute("data-meld-id");if(!match||!meldId)return;event.stopPropagation(),toggleTeamMeldWildEnd(match,0,meldId),playCardTap(1.06),saveAppState(state),renderApp();return}case"gm-discard":{let match=state.activeCardMatch;if(!match||uiState.selectedCardIds.length!==1)return;let cardId=uiState.selectedCardIds[0],discardedCard=match.players[0]?.hand?.find(c=>c.id===cardId),srcRect=document.querySelector(".hand-cards-fan .playing-card.is-selected")?.getBoundingClientRect(),res=discardCard(match,0,cardId);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],clearJustDrawnHighlight(),uiState.activeHint=null,res.closedHand?match.turnPhase!=="match_over"&&playBurracoChord("pulito"):res.tookPozzettoInBattuta?(playPozzettoSound(),showToast("Pozzetto preso in battuta!")):playCardTap(.9),syncCardMatchPostStep(match),saveAppState(state),renderApp();let discardCardsEls=document.querySelectorAll(".discard-fan .playing-card"),lastDiscardRect=discardCardsEls.length>0?discardCardsEls[discardCardsEls.length-1].getBoundingClientRect():document.querySelector(".discard-pile-zone")?.getBoundingClientRect();animateFlyingCard(srcRect,lastDiscardRect,discardedCard),scheduleAiIfNeeded();return}case"gm-toggle-sort":{let match=state.activeCardMatch;if(!match)return;let nextMode=match.handSortMode==="suit"?"rank":"suit";sortHumanHand(match,nextMode),playUiTap(),saveAppState(state),showToast(nextMode==="rank"?"Mano ordinata per Valore.":"Mano ordinata per Seme."),renderApp();return}case"gm-undo-melds":{let match=state.activeCardMatch;if(!match)return;let res=undoTurnMelds(match,0);if(!res.ok){playWarningTone(),showToast(res.reason,!0);return}uiState.selectedCardIds=[],uiState.activeHint=null,playUiTap(),saveAppState(state),showToast("Calate del turno annullate."),renderApp();return}case"gm-hint":{let match=state.activeCardMatch;if(!match)return;let hint=computePlayerHint(match,0);uiState.activeHint=hint,playUiTap(),showToast(hint.message,!1,4500),renderApp();return}case"gm-next-hand":{let match=state.activeCardMatch;if(!match)return;clearAiTimer(),startNextHand(match),uiState.selectedCardIds=[],clearJustDrawnHighlight(),uiState.activeHint=null,uiState.showDiscardModal=!1,uiState.zoomedMeldFocus=null,playCardTap(1.04),saveAppState(state),renderApp(),scheduleAiIfNeeded();return}case"gm-finish-match":{clearAiTimer(),state.activeCardMatch=null,resetCardTableTransientUi(),uiState.viewingCardSetup=!1,uiState.cardSetupDraft=createDefaultCardSetupDraft(state.settings),playUiTap(),saveAppState(state),renderApp();return}case"gm-open-history":{playUiTap(),uiState.showTableHistoryModal=!0,renderApp();return}case"gm-close-history":case"gm-close-history-backdrop":{playUiTap(),uiState.showTableHistoryModal=!1,renderApp();return}case"gm-confirm-exit":{let match=state.activeCardMatch;if(!match)return;if(match.turnPhase==="match_over"){clearAiTimer(),state.activeCardMatch=null,resetCardTableTransientUi(),uiState.viewingCardSetup=!1,saveAppState(state),renderApp();return}clearAiTimer(),playUiTap(),openConfirmDialog({iconName:"pause",title:"Sospendi o Lascia il Tavolo",message:"Vuoi mettere da parte questa partita tra le «Partite sospese» per iniziarne una nuova e riprenderla più avanti, aprire il menu lasciandola attiva, o terminarla?",confirmLabel:"Sospendi e Nuova",secondaryLabel:"Menu (tieni attiva)",tertiaryLabel:"Termina senza salvare",tertiaryDanger:!0,cancelLabel:"Continua a Giocare",onConfirm:()=>{clearAiTimer(),resetCardTableTransientUi(),suspendActiveCardMatch(state),uiState.viewingCardSetup=!1,uiState.cardSetupDraft=createDefaultCardSetupDraft(state.settings),playCardTap(.98),saveAppState(state),showToast("Partita messa da parte in «Partite sospese».")},onSecondary:()=>{clearAiTimer(),uiState.viewingCardSetup=!0,uiState.showTableHistoryModal=!1,playUiTap()},onTertiary:()=>{clearAiTimer(),state.activeCardMatch=null,resetCardTableTransientUi(),uiState.viewingCardSetup=!1,uiState.cardSetupDraft=createDefaultCardSetupDraft(state.settings),playUiTap(),saveAppState(state)}});return}case"reg-export-json":{let jsonText=exportAppBackupJson(state),dateTag=new Date().toISOString().slice(0,10);triggerJsonDownload(`burraco-reale-backup-${dateTag}.json`,jsonText),playUiTap(),showToast("Backup JSON esportato.");return}case"reg-trigger-import":{playUiTap();let fileInput=document.getElementById("backup-file-input");fileInput&&(fileInput.value="",fileInput.click());return}case"reg-delete-archive-item":{let archiveId=actionEl.getAttribute("data-archive-id");if(!archiveId)return;playUiTap(),openConfirmDialog({iconName:"trash",title:"Elimina Partita dallo Storico",message:"Vuoi rimuovere definitivamente questa voce dallo storico delle partite concluse?",confirmLabel:"Elimina",cancelLabel:"Annulla",danger:!0,onConfirm:()=>{state.archive=state.archive.filter(item=>item.id!==archiveId),playUiTap(),saveAppState(state),showToast("Voce rimossa dallo storico.")}});return}case"reg-clear-archive":{playUiTap(),openConfirmDialog({iconName:"trash",title:"Svuota Tutto lo Storico",message:"Confermi di voler cancellare tutte le partite salvate nello storico? Ti consigliamo di esportare prima un Backup JSON.",confirmLabel:"Svuota Storico",cancelLabel:"Annulla",danger:!0,onConfirm:()=>{state.archive=[],playUiTap(),saveAppState(state),showToast("Storico partite svuotato.")}});return}default:break}}function handleLiveInput(event){let target=event.target;if(!(target instanceof HTMLInputElement))return;let skKey=target.getAttribute("data-sk-input");if(skKey){let[arrName,idxStr]=skKey.split("."),idx=Number(idxStr)||0;Array.isArray(uiState.skDraft[arrName])&&(uiState.skDraft[arrName][idx]=target.value);return}let fastKey=target.getAttribute("data-sk-fast-input");if(fastKey&&uiState.skHandForm){let[idxStr,field]=fastKey.split("."),idx=Number(idxStr),item=uiState.skHandForm.items[idx];if(!item||field!=="baseInput"&&field!=="cardInput")return;let raw=target.value.trim();raw===""||raw==="-"||raw==="+"?item[field]="":item[field]=Math.trunc(Number(raw)||0);let calc=calculateTeamHandScore(item),perCapita=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,formulaBar=document.querySelector(`[data-live-formula="${idx}"]`);formulaBar&&(formulaBar.innerHTML=`
        <span>Base <strong>${formatSignedPoints(calc.basePoints)}</strong> + Carte <strong>${formatSignedPoints(calc.netCardPoints)}</strong></span>
        <strong>${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} • A testa: ${formatSignedPoints(perCapita)}`:`Tot: ${formatSignedPoints(calc.totalPoints)}`}</strong>
      `);let headerBadge=document.querySelector(`[data-panel-total-badge="${idx}"]`);headerBadge&&(headerBadge.textContent=item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} (${formatSignedPoints(perCapita)} a testa)`:`Totale: ${formatSignedPoints(calc.totalPoints)}`);return}let ptsKey=target.getAttribute("data-sk-pts-input");if(ptsKey&&uiState.skHandForm){let[idxStr,field]=ptsKey.split("."),idx=Number(idxStr),item=uiState.skHandForm.items[idx];if(!item||field!=="tablePoints"&&field!=="handPoints")return;let cleanVal=Math.max(0,Math.floor(Number(target.value)||0));item[field]=cleanVal;let calc=calculateTeamHandScore(item),perCapita=item.isPair?splitPairPoints(calc.totalPoints):calc.totalPoints,formulaBar=document.querySelector(`[data-live-formula="${idx}"]`);formulaBar&&(formulaBar.innerHTML=`
        <span>Base (${formatSignedPoints(calc.basePoints)}) + Punti (+${calc.tablePoints} − ${calc.handPoints} = ${formatSignedPoints(calc.netCardPoints)})</span>
        <strong>${item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} • A testa: ${formatSignedPoints(perCapita)}`:`Totale Smazzata: ${formatSignedPoints(calc.totalPoints)}`}</strong>
      `);let headerBadge=document.querySelector(`[data-panel-total-badge="${idx}"]`);headerBadge&&(headerBadge.textContent=item.isPair?`Coppia: ${formatSignedPoints(calc.totalPoints)} (${formatSignedPoints(perCapita)} a testa)`:`Totale: ${formatSignedPoints(calc.totalPoints)}`);return}if(target.getAttribute("data-gm-input")==="playerName"){uiState.cardSetupDraft.playerName=target.value;return}if(target.getAttribute("data-settings-input")==="playerName"){let val=target.value.trim();state.settings.playerName=val||"Tu",state.activeCardMatch||(uiState.cardSetupDraft.playerName=state.settings.playerName),saveAppState(state)}}function handleFocusIn(event){let target=event.target;if(!(target instanceof HTMLInputElement))return;let skKey=target.getAttribute("data-sk-input");skKey&&(uiState.skDraft.activeInputKey=skKey)}async function handleFileChange(event){let target=event.target;if(!(target instanceof HTMLInputElement)||target.id!=="backup-file-input")return;let file=target.files?.[0];if(file)try{let text=await file.text(),imported=parseImportedBackupJson(text);clearAiTimer(),state={...imported,activeTab:"regole"},uiState.skDraft=createDefaultSetupDraft(state.settings),uiState.cardSetupDraft=createDefaultCardSetupDraft(state.settings),uiState.viewingSkSetup=!1,uiState.viewingCardSetup=!1,uiState.selectedCardIds=[],uiState.activeHint=null,uiState.skHandForm=null,saveAppState(state),playBurracoChord("pulito"),showToast("Backup JSON importato con successo!"),renderApp()}catch(err){playWarningTone(),showToast(err?.message||"Errore durante la lettura del file JSON.",!0)}}function initApp(){document.addEventListener("click",handleActionClick),document.addEventListener("input",handleLiveInput),document.addEventListener("focusin",handleFocusIn),document.addEventListener("change",handleFileChange),state.activeCardMatch&&syncCardMatchPostStep(state.activeCardMatch),renderApp(),scheduleAiIfNeeded()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",initApp):initApp();})();
