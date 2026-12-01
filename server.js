// Dragon Warriors Zenkaishin — backend multiplayer V12
// Requer Node.js 20+ e pacote ws. Um processo atende os três servidores oficiais.
const WebSocket = require('ws');
const http = require('http');
const PORT = process.env.PORT || 3000;
const MAX_PLAYERS = 5;
const roomNames = ['Servidor 1','Servidor 2','Servidor 3'];
const rooms = new Map(roomNames.map((name,i)=>['server-'+(i+1),{id:'server-'+(i+1),name,clients:new Map(),leaderId:null,world:null}]));
const server = http.createServer((req,res)=>{res.writeHead(200,{'content-type':'application/json','access-control-allow-origin':'*'});res.end(JSON.stringify({game:'Dragon Warriors Zenkaishin',status:'online',servers:[...rooms.values()].map(r=>({id:r.id,name:r.name,players:r.clients.size,maxPlayers:MAX_PLAYERS}))}));});
const wss = new WebSocket.Server({server});
const uid=()=>Math.random().toString(36).slice(2,10);
function send(ws,obj){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(obj));}
function roster(room){const players={};for(const [id,c] of room.clients)players[id]=c.player||{name:c.name};return {type:'roster',players,leaderId:room.leaderId};}
function broadcast(room,obj,except=null){for(const c of room.clients.values())if(c.ws!==except)send(c.ws,obj);}
function leave(client){if(!client.room)return;const room=rooms.get(client.room);if(!room)return;room.clients.delete(client.id);if(room.leaderId===client.id)room.leaderId=room.clients.keys().next().value||null;if(room.clients.size===0)room.world=null;else broadcast(room,roster(room));client.room=null;}
wss.on('connection',ws=>{const client={ws,id:uid(),room:null,name:'Guerreiro',player:null};ws.on('message',raw=>{let msg;try{msg=JSON.parse(raw.toString())}catch{return}if(!msg||typeof msg.type!=='string')return;
 if(msg.type==='join'){if(client.room)return;const room=rooms.get(String(msg.roomId));if(!room){send(ws,{type:'error',message:'Servidor inválido.'});return}if(room.clients.size>=MAX_PLAYERS){send(ws,{type:'roomFull'});return}client.room=room.id;client.name=String(msg.name||'Guerreiro').slice(0,20);room.clients.set(client.id,client);if(!room.leaderId)room.leaderId=client.id;send(ws,{type:'joined',playerId:client.id,leaderId:room.leaderId,roomName:room.name,players:Object.fromEntries([...room.clients].map(([id,c])=>[id,c.player||{name:c.name}]))});broadcast(room,roster(room),ws);return;}
 if(!client.room)return;const room=rooms.get(client.room);if(!room)return;
 if(msg.type==='player'){const p=msg.player||{};client.player={name:client.name,x:Number(p.x)||0,y:Number(p.y)||0,face:Number(p.face)||1,walk:Number(p.walk)||0,form:Number(p.form)||0,formName:String(p.formName||'Base').slice(0,40),race:String(p.race||'Saiyajin').slice(0,30),hair:String(p.hair||'#ffd92f').slice(0,20),power:Math.max(0,Math.min(1e12,Number(p.power)||0)),mult:Math.max(1,Math.min(1e12,Number(p.mult)||1)),kaioken:Math.max(0,Math.min(100,Number(p.kaioken)||0)),hp:Math.max(0,Number(p.hp)||0),maxhp:Math.max(1,Number(p.maxhp)||1)};broadcast(room,{type:'player',playerId:client.id,player:client.player},ws);return;}
 if(msg.type==='snapshot'&&client.id===room.leaderId){room.world=msg;broadcast(room,{type:'snapshot',stage:msg.stage,enemies:msg.enemies,boss:msg.boss,orbs:msg.orbs,world:msg.world},ws);return;}
 if(msg.type==='action'&&client.id!==room.leaderId){const leader=room.clients.get(room.leaderId);if(leader)send(leader.ws,{type:'action',action:msg.action,player:client.player});return;}
 if(msg.type==='ping'){send(ws,{type:'pong',clientTime:msg.clientTime});return;}
 if(msg.type==='chat'){const message=String(msg.message||'').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,180);if(!message)return;broadcast(room,{type:'chat',name:client.name,message});return;}
 });ws.on('close',()=>leave(client));ws.on('error',()=>leave(client));});
server.listen(PORT,'0.0.0.0',()=>console.log('V12 multiplayer server listening on '+PORT));
