import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {appendFileSync,mkdirSync} from 'node:fs';
import {join as joinPath} from 'node:path';
import {fileURLToPath} from 'node:url';
// Wrapper change: the debug trail is size-rotated (2MB x 3, lib/rotating-log)
// and its target can be overridden (DSH_MOSS_RELAY_DEBUG_LOG: a path, or
// 'off') so test runs write into a temp directory instead of the source tree.
const DBG_DEFAULT=()=>fileURLToPath(new URL('../.relay-debug.jsonl',import.meta.url));
const dbg=(kind,payload)=>{appendJsonLine(logTargetFromEnv(process.env.DSH_MOSS_RELAY_DEBUG_LOG,DBG_DEFAULT()),{t:new Date().toISOString(),kind,...payload})};
import {randomBytes,timingSafeEqual} from 'node:crypto';
import WebSocket,{WebSocketServer} from 'ws';
import {createDelegationBridge} from '@mossai/mosslive';
import {validateRequest,filterEvent} from './public-api.mjs';
import {appendJsonLine,logTargetFromEnv} from '../../lib/rotating-log.mjs';
import {LONG_TASK_PROMISE} from '../../lib/copy.mjs';
const assets=new Set(['js/client-demo.js','js/product-view.js','js/public-session.js','js/speaker.js','js/playback.js','js/mic.js','js/pcm.js','js/capture-worklet.js','product/index.css','product/voice.css','product/client.css','product/orb-renderer.js','product/mosi-logo.png','product/index.html']);
const browserActions=new Set(['media.mode','mic_state','video.state','video.stream_focus','playback.chunk.completed','playback.completed','playback.stopped','session.update','conversation.item.create','response.create','ping']);
const loopback=h=>['localhost','127.0.0.1','[::1]'].includes(h);
/**
 * Wrapper change: turn a failed MOSS handshake/connection into a message the
 * call panel can show and act on. This is what stops the panel from reporting
 * only "relay connection failed" for both a bad key and an unreachable host.
 */
export function describeUpstreamFailure({statusCode=0,errorCode='',closeCode=0,reason='',url=''}={}){
 const where=(()=>{try{const u=new URL(url);return u.origin+u.pathname}catch{return 'api.mosi.cn'}})();
 const next='运行 npm run doctor 可复检 key、网络和配置。';
 if(statusCode===401||statusCode===403)return {code:'MOSS_AUTH_FAILED',message:`MOSS 拒绝了这个 API key（HTTP ${statusCode}）：更新插件配置 apiKey、环境变量 MOSS_API_KEY 或插件目录 .moss-api-key 后重新开始通话。${next}`};
 // 402 is MOSS's billing_error / insufficient_credits, not a network fault:
 // telling the user to check mossUrl here sends them down the wrong path.
 if(statusCode===402)return {code:'MOSS_INSUFFICIENT_CREDITS',message:`MOSS 账户余额或额度不足（HTTP 402 billing_error）：去 platform.moss.cn 控制台充值，或换一把有额度的 key 后重新开始通话。这不是网络或 mossUrl 的问题。`};
 if(statusCode===429)return {code:'MOSS_RATE_LIMITED',message:`MOSS 限流（HTTP 429）：等几十秒再试；持续出现就降低同时通话数。`};
 if(statusCode===404)return {code:'MOSS_URL_NOT_FOUND',message:`MOSS 握手地址返回 404（${where}）：检查插件配置 mossUrl。${next}`};
 if(statusCode>=500)return {code:'MOSS_UNAVAILABLE',message:`MOSS 服务端在握手时返回 HTTP ${statusCode}（${where}）：稍后重试，或检查 mossUrl。${next}`};
 if(statusCode)return {code:`MOSS_HTTP_${statusCode}`,message:`MOSS 握手返回 HTTP ${statusCode}（${where}）：检查 mossUrl 与网络。${next}`};
 const text=String(reason||'').trim();
 if(/unauthor|invalid.{0,20}(key|token)|forbidden|bad.?key|401|403/i.test(text))return {code:'MOSS_AUTH_FAILED',message:`MOSS 拒绝了连接（${text}）：更新 apiKey / MOSS_API_KEY 后重试。${next}`};
 const code=String(errorCode||'');
 const network=['ECONNREFUSED','ENOTFOUND','EAI_AGAIN','ETIMEDOUT','ECONNRESET','EHOSTUNREACH','ENETUNREACH','CERT_HAS_EXPIRED','UNABLE_TO_VERIFY_LEAF_SIGNATURE','ERR_TLS_CERT_ALTNAME_INVALID','ERR_SSL_WRONG_VERSION_NUMBER'];
 if(network.includes(code))return {code:'MOSS_UNREACHABLE',message:`连不上 MOSS（${where}，${code}）：检查网络/代理、mossUrl 配置，或稍后重试。${next}`};
 const close=Number(closeCode)||0;
 if(close===1006||close===1015)return {code:'MOSS_UNREACHABLE',message:`与 MOSS 的连接异常断开（${close}）：检查网络/代理、mossUrl 配置后重试。${next}`};
 if(close===1008)return {code:'MOSS_AUTH_FAILED',message:`MOSS 以 1008（policy violation）关闭连接：key 或 model 可能没有权限，检查 apiKey 与 model。${next}`};
 if(close===1011)return {code:'MOSS_UNAVAILABLE',message:`MOSS 服务端报错（1011）：稍后重试。${next}`};
 if(close===1000||close===1001)return {code:'MOSS_CLOSED',message:`MOSS 关闭了连接（${close}${text?'，'+text:''}）：重新开始通话。${next}`};
 if(code)return {code:'MOSS_CONNECT_FAILED',message:`与 MOSS 的连接失败（${code}${text?'：'+text:''}）：检查网络/代理和 mossUrl。${next}`};
 return {code:'MOSS_CONNECT_FAILED',message:`与 MOSS 的连接失败${text?'（'+text+'）':''}：检查网络/代理和 mossUrl。${next}`};
}
/**
 * Is the page on the other end of this socket still there?
 *
 * A TCP connection can stay open long after the client is gone, so ping it and
 * wait briefly for the pong. A local page answers in well under 100ms.
 */
function browserAlive(socket){
 if(!socket||socket.readyState!==WebSocket.OPEN)return Promise.resolve(false);
 return new Promise(resolve=>{
  let settled=false,timer=null;
  // `ws` calls the ping() callback when the frame is flushed, not when a pong
  // arrives, so the answer has to be read from the pong event itself.
  const finish=value=>{
   if(settled)return;settled=true;clearTimeout(timer);socket.off('pong',onPong);resolve(value);
  };
  const onPong=()=>finish(true);
  socket.once('pong',onPong);
  timer=setTimeout(()=>finish(false),600);
  try{socket.ping();}catch{socket.off('pong',onPong);finish(false);}
 });
}
function shortTitle(text){
 let t=String(text||'').replace(/\s+/g,' ').trim();
 t=t.replace(/^用户原话[:：]?\s*/,'').replace(/^用户(说|问)[:：]?\s*/,'');
 t=t.replace(/^[「“"']/,'').replace(/[」”"']$/,'');
 // Drop leading filler and politeness, but never split on commas: a task
 // like "啊，帮我查一下北京的天气" must keep its verb.
 const filler=/^(?:啊|哦|嗯|呃|诶|哎|那个|然后|还有|就是|好|帮我|帮|麻烦你|麻烦|请|你)[，,、。.．\s]*/;
 for(let i=0;i<6&&filler.test(t);i++)t=t.replace(filler,'');
 t=t.replace(/[吧呢啊啦呀]+$/,'');
 const m=t.match(/^[^。！？!?；;]{1,24}/);
 const cut=m?m[0]:t;
 const rest=t.slice(cut.length).replace(/^[。！？!?；;，,、\s]+/,'');
 const trimmed=cut.replace(/[。！？!?；;，,、\s]+$/,'').replace(/[吧呢啊啦呀]+$/,'').trim();
 return (trimmed+(rest?'…':''))||'后台任务';
}

export function taskTitle(data,apiKey='') {
 if(data?.purpose==='reasoning')return '正在思考';
 if(data?.purpose!=='task'||typeof data.objective!=='string')return '后台任务';
 const clean=data.objective.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim();
 const chars=Array.from(apiKey?clean.split(apiKey).join('[redacted]'):clean);
 return chars.length?chars.slice(0,40).join('')+(chars.length>40?'…':''):'后台任务';
}
export async function startLocalClient({listen='127.0.0.1:17860',url,apiKey,model,user,delegation='client',run,instructions,persona,token:fixedToken,frameAncestors='none',allowedOrigins=[],historyDir=null,onCallEnd=null,...runnerOptions}){
 const address=new URL(url),bind=new URL(`http://${listen}`);
 if(!loopback(bind.hostname)||!['client','none'].includes(delegation))throw Error('INVALID_LOCAL_CONFIGURATION');
 if((address.protocol!=='wss:'&&!(address.protocol==='ws:'&&loopback(address.hostname)))||address.username||address['pass'+'word']||address.search||address.hash)throw Error('PUBLIC_WSS_URL_REQUIRED');
 if(!apiKey||/[\r\n]/.test(apiKey))throw Error('API_KEY_REQUIRED');
 if(delegation==='client'){const probe=createDelegationBridge({run,...runnerOptions,send:()=>{}});await probe.close();}
 if(model)address.searchParams.set('model',model);if(user)address.searchParams.set('user',user);
 // Wrapper change: a caller may pin the connection token so an already-open
 // call page survives a relay restart instead of failing with a stale token.
 // Wrapper change: keep a local, append-only record of what both sides said
 // and which tasks were dispatched, so a call is reviewable after it ends.
 const historyFile=historyDir?joinPath(historyDir,`${new Date().toISOString().slice(0,10)}.jsonl`):null;
 const appendHistory=(kind,text)=>{if(!historyFile)return;try{mkdirSync(historyDir,{recursive:true});appendFileSync(historyFile,JSON.stringify({t:new Date().toISOString(),kind,text:String(text??'').slice(0,2000)})+'\n');}catch{}};
 const token=fixedToken||randomBytes(32).toString('hex'),wss=new WebSocketServer({noServer:true,maxPayload:16*1024*1024});
 let active,closing=false,cleanupError,closePromise;
 const server=createServer(async(req,res)=>{
  const reject=(code)=>{res.writeHead(code);res.end();};
  if(req.headers.host!==authority)return reject(403);
  if(req.method!=='GET')return reject(405);
  const path=new URL(req.url,`http://${authority}`).pathname,name=path==='/'?'product/index.html':path.slice(1);
  dbg('http-get',{path,ua:String(req.headers['user-agent']||'').slice(0,40),dest:req.headers['sec-fetch-dest']||''});
  if(path==='/report'){
   dbg('page-error',{message:String(new URL(req.url,`http://${authority}`).searchParams.get('m')||'').slice(0,400)});
   res.writeHead(204,{'Content-Type':'text/plain'});res.end();return;
  }
  if(!assets.has(name))return reject(404);
  try{const body=await readFile(new URL(`../web/${name}`,import.meta.url));
   res.writeHead(200,{'Content-Type':name.endsWith('.html')?'text/html; charset=utf-8':name.endsWith('.css')?'text/css':name.endsWith('.png')?'image/png':'text/javascript','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':`default-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors ${frameAncestors}`});res.end(body);
  }catch{reject(500);}
 });
 let authority;
 server.on('upgrade',async(req,socket,head)=>{try{
  const reject=code=>{socket.end(`HTTP/1.1 ${code} Rejected\r\nConnection: close\r\n\r\n`);};
  const path=new URL(req.url,`http://${authority}`),given=Buffer.from(path.searchParams.get('token')??'');
  // Wrapper change: the call page may be served from the harness origin and
  // connect here cross-origin, so accept that origin as well.
  const allowed=new Set([`http://${authority}`,...allowedOrigins]);
  // Wrapper change: the harness desktop shell loads the UI from a custom
  // scheme (dsh-app://app), so the page origin is not an http URL. The
  // unguessable token plus the pinned Host header carry the authentication;
  // the origin is only logged.
  const originOk=allowed.has(req.headers.origin)||String(req.headers.origin||'').startsWith('dsh-app://');
  const ok=req.headers.host===authority&&originOk&&path.pathname==='/connect'&&given.length===token.length&&timingSafeEqual(given,Buffer.from(token));
  dbg('ws-upgrade',{ok,path:path.pathname,origin:String(req.headers.origin||''),host:String(req.headers.host||'')});
  if(!ok)return reject(403);
  // Wrapper change: a page that vanished (sleep, Wi-Fi drop) leaves a socket
  // the server still believes is open, so a reconnecting page would be told
  // 409 forever. Probe the old socket first: a live second tab answers the
  // ping in milliseconds and keeps the single-session rule, a dead one is
  // taken over.
  if(active){
   const previous=active;
   const alive=await browserAlive(previous.browserSocket);
   dbg('takeover-check',{alive});
   if(!alive){
    previous.stop();
    await Promise.race([previous.complete,new Promise(resolve=>setTimeout(resolve,1500))]);
   }
  }
  // A new session may arrive while cancellation from the old one is settling.
  const settling=active&&active.stopping?active:null;
  if(settling){
   let timeout;
   await Promise.race([settling.complete,new Promise(resolve=>{timeout=setTimeout(resolve,10000);})]);
   clearTimeout(timeout);
  }
  if(socket.destroyed)return;
  if(closing)return reject(503);if(active)return reject(409);
  wss.handleUpgrade(req,socket,head,browser=>{
   const upstream=new WebSocket(address,{headers:{Authorization:`Bearer ${apiKey}`},followRedirects:false,handshakeTimeout:15000,maxPayload:16*1024*1024});
   const callLog=[];
   const recordHistory=(kind,text)=>{const entry={t:new Date().toISOString(),kind,text:String(text??'').slice(0,2000)};callLog.push(entry);appendHistory(kind,text);};
   let bridge,done,attached=false,ended=false,keepAlive=null;
   const complete=new Promise(r=>done=r);
   const record={complete,stop,browserSocket:browser,get stopping(){return ended;}};active=record;
   const attachTimer=setTimeout(()=>sendFailure({code:'MOSS_ATTACH_TIMEOUT',message:`连上了 MOSS，但 15 秒内没有返回 session_attached：检查插件配置 mossUrl/model（${address.origin+address.pathname}），或 MOSS 服务状态；运行 npm run doctor 复检。`}),15000);
   let failureSent=false;
   /**
    * Wrapper change: a problem that only affects one frame is reported to the
    * page and then ignored. Before this, every dispatch error, unknown event or
    * rejected page message called `stop()` and dropped a live call — a single
    * stray frame was enough to end a conversation.
    */
   function notify(failure){
    if(ended)return;
    try{
     if(browser.readyState===WebSocket.OPEN)browser.send(JSON.stringify({type:'relay.notice',code:failure.code||'RELAY_NOTICE',message:failure.message||'本地中继忽略了这条消息。',recoverable:true}));
    }catch{}
    dbg('relay-notice',{code:failure.code,message:String(failure.message||'').slice(0,300)});
   }
   function sendFailure(failure){
    if(failureSent||ended)return;failureSent=true;
    try{
     if(browser.readyState===WebSocket.OPEN)browser.send(JSON.stringify({type:'relay.error',code:failure.code||'MOSS_CONNECT_FAILED',message:failure.message||'与 MOSS 的连接失败。'}));
    }catch{}
    // Give the error frame a chance to reach the page before closing the socket.
    setTimeout(stop,80);
   }
   function stop(){
    if(ended)return;ended=true;clearTimeout(attachTimer);if(keepAlive)clearInterval(keepAlive);
    for(const pending of pendingAcks.values())clearTimeout(pending.timer);
    pendingAcks.clear();
    if(inlineTimer){clearTimeout(inlineTimer);inlineTimer=null;}
    browser.terminate();upstream.terminate();
    // Wrapper change: free the session slot immediately. Waiting for the
    // bridge/executor to settle before clearing `active` rejected every
    // reconnect with 409 for as long as a task kept the bridge open.
    if(active===record)active=null;done();
    Promise.resolve(bridge?.close()).catch(e=>{cleanupError=e;}).finally(()=>{
     if(onCallEnd&&callLog.length)Promise.resolve().then(()=>onCallEnd(callLog)).catch(()=>{});
    });
   }
   // UI notifications stay on the local connection and contain no executor output.
   const tasks=new Map(),receipts=new Map(),titles=new Map(),delegationIds=new Set();
   function taskStatus(id,status){
    if(!id||ended)return;
    const previous=tasks.get(id);
    if(status==='queued'&&tasks.has(id))return;
    if(previous===status)return;
    if(['completed','failed','cancelled'].includes(previous))return;
    tasks.set(id,status);
    if(browser.readyState===WebSocket.OPEN)browser.send(JSON.stringify({type:'demo.task',id,status,title:titles.get(id)||'后台任务'}));
   }
   // Every executor, including Pi, enters the same SDK bridge.
   if(delegation==='client')bridge=createDelegationBridge({...runnerOptions,
    run:async(task,context)=>{
     taskStatus(task.delegationId,'running');
     return run(task,context);
    },
    send:frame=>new Promise((resolve,reject)=>{
     if(upstream.readyState!==WebSocket.OPEN){reject(Error('CONNECTION_CLOSED'));return;}
     if(frame.status==='in_progress')taskStatus(frame.delegation_id,'progress');
     if(frame.status==='completed'||frame.status==='failed'){
      receipts.set(frame.event_id,{id:frame.delegation_id,status:frame.status});
      taskStatus(frame.delegation_id,'returning');
     }
     upstream.send(JSON.stringify(frame),error=>error?reject(error):resolve());
    }),
    onError:e=>{if(e.code!=='EXECUTOR_FAILED')stop();},
   });
   // Wrapper change: one async tool makes the DSH executor reachable for any
   // request the front model would otherwise answer from its own knowledge.
   const HOST_STATUS_TOOL={type:'function',name:'dsh_tasks',description:'查询当前语音任务的整体进展：哪些在跑、哪些已完成、各自结果摘要。用户问“进展怎么样了/有哪些任务”时调用。',parameters:{type:'object',properties:{},additionalProperties:false}};
   const taskLog=new Map();
   function statusText(){
    const running=[],finished=[];
    for(const [id,t] of taskLog){
     const title=Array.from(t.objective).slice(0,24).join('');
     if(t.status==='running')running.push(`「${title}」已进行 ${Math.max(1,Math.round((Date.now()-t.startedAt)/1000))} 秒`);
     else finished.push(`「${title}」${t.status==='failed'?'失败':'完成'}，结果：${Array.from(t.output||'').slice(0,60).join('')}`);
    }
    if(!running.length&&!finished.length)return '现在没有任何语音任务。';
    const parts=[];
    if(running.length)parts.push(`进行中 ${running.length} 个：`+running.join('；'));
    if(finished.length)parts.push(`已完成 ${finished.length} 个：`+finished.slice(-3).join('；'));
    return Array.from(parts.join('。')).slice(0,1900).join('');
   }
   const HOST_TOOL={type:'function',name:'dsh_task',description:'把需要查询、执行或涉及外部世界、实时信息、本机文件与项目的请求交给 DSH 后台执行，返回纯文本结果。硬性要求：凡是「查/搜/做/订/提醒/找/算」等有明确产出的用户请求，一律调用本工具转交，不要凭记忆直接回答或编造结果；只有闲聊、确认和澄清性追问可以不调用。For offline files needing precise timestamps, prefer the agent-ear skill.',parameters:{type:'object',properties:{objective:{type:'string',description:'要完成的任务，包含必要的上下文'},urgent:{type:'boolean',description:'用户明确要求立刻停止或马上处理时设为 true：会让主 Bot 中断当前任务，先把已排队的需求按顺序发出去'}},required:['objective']},execution_mode:'async_effect',read_only:false};
   const SLOW={};
   const settingsTimeout=()=>110000;
   const recentResults=new Map();
   // Keyed by objective: identical calls are coalesced, different ones run in
   // parallel (one subagent each) instead of queueing behind each other.
   const inflight=new Map();
   const confirmed=new Set();
   let flushTimer=null;
   const LONG_TASK_MS=Number(process.env.DSH_MOSS_LONG_TASK_MS)||100000;
   // Wrapper change: one shared promise copy (lib/copy.mjs) so the relay and
   // the host fallback never promise two different things for one task.
   const COMMENTARY=LONG_TASK_PROMISE;
   function sendCommentary(text){
    if(upstream.readyState!==WebSocket.OPEN)return;
    upstream.send(JSON.stringify({action:'session.commentary.append',content:Array.from(String(text)).slice(0,2000).join(''),status:'completed',event_id:'cmt_'+Math.random().toString(36).slice(2)}));
   }
   /**
    * Wrapper change: result delivery is a small state machine, not a
    * best-effort send. Before this, deliverToolResult only fired
    * conversation.item.create and the speak request (response.create) was
    * triggered exclusively by MOSS echoing conversation.item.created back —
    * one lost or delayed upstream frame and the task result was never spoken
    * (2026-11-11 call logs: tasks finished in 1.6-25s, roughly half of the
    * results never announced). Now each call_id goes
    *   sent -> (echo -> speak)
    *        | (ack timeout -> one retry -> speak on echo)
    *        | (second ack timeout -> force response.create anyway).
    *
    * The result text is recorded by the caller with recordHistory('result')
    * before delivery, so even the final failure path leaves an audit trail.
    */
   const RESULT_ACK_TIMEOUT_MS=(()=>{
    const value=Number(process.env.DSH_MOSS_RESULT_ACK_TIMEOUT_MS);
    // Default 4s: longer than a slow echo round-trip, short enough that a
    // silent user never waits more than ~8s (retry + flush debounce) for a
    // result that has already landed locally.
    return Number.isFinite(value)&&value>=100?value:4000;
   })();
   const pendingAcks=new Map();
   /**
    * Wrapper change (mechanism, not prompt-wish): the front model sometimes
    * answers a task-shaped request inline instead of delegating to dsh_task.
    * A turn is tracked from input.transcript.done to its answer; if the answer
    * is substantial and no tool was called within a short grace window, the
    * turn is flagged `answered_inline` in the audit trail and the model gets
    * one silent system reminder (capped), so the behaviour is corrected and at
    * minimum always recorded. A short grace window tolerates "speak first,
    * delegate right after".
    */
   const INLINE_ANSWER_MIN_CHARS=40;
   const INLINE_GRACE_MS=(()=>{const v=Number(process.env.DSH_MOSS_INLINE_GRACE_MS);return Number.isFinite(v)&&v>=0?v:2500})();
   let turnOpen=false,turnSawTool=false,inlineTimer=null,inlineNudges=0,speaking=false;
   function noteToolCall(){turnSawTool=true;if(inlineTimer){clearTimeout(inlineTimer);inlineTimer=null;}}
   function maybeFlagInline(text){
    if(!turnOpen||turnSawTool)return;
    if(Array.from(String(text||'')).length<INLINE_ANSWER_MIN_CHARS)return;
    if(inlineTimer)clearTimeout(inlineTimer);
    inlineTimer=setTimeout(()=>{
     inlineTimer=null;
     if(!turnOpen||turnSawTool)return;
     recordHistory('audit','answered_inline: '+String(text).replace(/\s+/g,' ').slice(0,300));
     dbg('answered-inline',{chars:Array.from(String(text)).length});
     nudgeDelegation();
    },INLINE_GRACE_MS);
    inlineTimer.unref?.();
   }
   function nudgeDelegation(){
    if(inlineNudges>=3||upstream.readyState!==WebSocket.OPEN)return;
    inlineNudges++;
    // Wrapper change: steer the next turn through session.update.
    // `conversation.item.create` accepts only `function_call_output`; sending a
    // `message` item came back as invalid_public_request and surfaced in the
    // panel as "MOSS 返回错误 invalid_public_request" (2026-12-03). Omitted
    // session fields keep their current values, so only instructions change.
    const base=String(instructions||'').trim();
    if(base){
     try{upstream.send(JSON.stringify({action:'session.update',session:{instructions:base+'\n11. 需要查询、执行、订票、定时提醒或访问外部信息的请求，必须调用 dsh_task 交给后台，不要凭记忆直接回答。'}}));}catch{}
    }
    dbg('delegation-nudge',{count:inlineNudges,via:base?'session.update':'skipped'});
   }
   function armAck(id){
    const pending=pendingAcks.get(id);if(!pending)return;
    clearTimeout(pending.timer);
    pending.timer=setTimeout(()=>ackTimeout(id),RESULT_ACK_TIMEOUT_MS);
    pending.timer.unref?.();
   }
   function ackTimeout(id){
    const pending=pendingAcks.get(id);if(!pending)return;
    if(pending.attempts<2){
     // Retry choice: rebuild the item instead of jumping straight to
     // response.create. If the dropped frame was the create itself (the
     // likelier failure mode), a bare response.create would ask MOSS to
     // answer without any tool output at all. Resending is safe in the other
     // mode too (create landed, echo lost): the item carries a stable
     // `out_<call_id>` id so an id-honouring MOSS upserts instead of
     // duplicating, and worst case the model sees the same output twice —
     // far less harmful than a permanently silent result.
     pending.attempts++;
     dbg('result-ack-retry',{callId:id,attempt:pending.attempts});
     sendToolOutput(id,pending.output);
     armAck(id);
     return;
    }
    // Final fallback: MOSS never echoed at all. Force the speak request
    // anyway — an unacknowledged result must never become a silent loss. If
    // MOSS genuinely did not register the item it may answer without the
    // tool output, but the result is already recorded in the call history.
    clearTimeout(pending.timer);
    pendingAcks.delete(id);
    dbg('result-ack-forced',{callId:id});
    confirmed.add(id);
    flushResponseCreate();
   }
   function sendToolOutput(id,output){
    if(upstream.readyState!==WebSocket.OPEN)return false;
    upstream.send(JSON.stringify({action:'conversation.item.create',item:{type:'function_call_output',call_id:id,output,id:'out_'+id}}));
    return true;
   }
   function deliverToolResult(id,output){
    const text=String(output??'').slice(0,2000);
    taskStatus(id,'returning');
    const previous=pendingAcks.get(id);
    if(previous)clearTimeout(previous.timer);
    const pending={attempts:1,timer:null,output:text};
    pendingAcks.set(id,pending);
    if(!sendToolOutput(id,text)){
     // Nothing can be delivered on a dead socket; the caller already
     // recorded the result, so this is a logged dead end, not a silent one.
     pendingAcks.delete(id);
     dbg('result-delivery-dead',{callId:id});
     return;
    }
    armAck(id);
   }
   let flushDeferStart=0;
   const FLUSH_MAX_DEFER_MS=10000;
   function flushResponseCreate(){
    if(flushTimer)clearTimeout(flushTimer);
    const fire=()=>{
     flushTimer=null;
     if(!confirmed.size||upstream.readyState!==WebSocket.OPEN)return;
     // Wrapper change: never ask for a new response while MOSS is still
     // speaking. The tool result often lands while the front model is saying
     // "我看看", so response.create restarted playback right after the user
     // interrupted it — indistinguishable from barge-in being ignored
     // (2026-12-03). Wait for the turn to end, with a bounded wait.
     if(speaking){
      if(!flushDeferStart)flushDeferStart=Date.now();
      if(Date.now()-flushDeferStart<FLUSH_MAX_DEFER_MS){
       dbg('response-create-deferred',{ids:[...confirmed],waiting:Date.now()-flushDeferStart});
       flushTimer=setTimeout(fire,250);
       return;
      }
     }
     flushDeferStart=0;
     const ids=[...confirmed];confirmed.clear();
     dbg('response-create',{ids,speaking});
     upstream.send(JSON.stringify({action:'response.create',response:{call_ids:ids}}));
     for(const id of ids)taskStatus(id,'completed');
    };
    flushTimer=setTimeout(fire,400);
   }
   const normalize=text=>Array.from(String(text).replace(/\s+/g,'')).join('');
   function handleHostTool(call){
    noteToolCall();
    if(typeof run!=='function')return;
    const id=call.call_id;
    let args={};try{args=JSON.parse(call.arguments||'{}')}catch{}
    const objective=typeof args.objective==='string'&&args.objective.trim()?args.objective:String(call.arguments||'');
    const urgent=args.urgent===true;
    if(urgent)recordHistory('audit','urgent_task: '+String(objective).replace(/\s+/g,' ').slice(0,200));
    const key=normalize(objective);
    recordHistory('task',objective);
    if(!titles.has(id))titles.set(id,shortTitle(objective));
    const running=inflight.get(key);
    if(running){running.callIds.add(id);taskStatus(id,'running');return;}
    const cached=recentResults.get(key);
    if(cached&&cached.at>Date.now()-120000){recordHistory('result',cached.output);deliverToolResult(id,cached.output);flushResponseCreate();return;}
    const controller=new AbortController();
    const entry={callIds:new Set([id]),controller,objective,startedAt:Date.now(),status:'running',output:''};
    taskLog.set(key,entry);
    while(taskLog.size>50)taskLog.delete(taskLog.keys().next().value);
    inflight.set(key,entry);
    taskStatus(id,'running');
    const work=Promise.resolve()
     .then(()=>run({delegationId:id,objective,purpose:'task',urgent,context:[],timeoutMs:settingsTimeout()},{signal:controller.signal,reportProgress:()=>false}))
     .catch(error=>'任务执行失败：'+((error&&error.message)||error));
    // Wrapper change: clear the race timer once the task settles. Leaving it
    // behind kept one 100-second handle per task alive for the whole call.
    let deadlineTimer=null;
    const deadline=new Promise(resolve=>{deadlineTimer=setTimeout(()=>resolve(SLOW),LONG_TASK_MS);});
    entry.promise=Promise.race([work,deadline]).then(async raced=>{
     const ids=[...entry.callIds];
     inflight.delete(key);
     if(raced===SLOW){
      // Long-horizon task (e.g. "remind me in two minutes"): answer the call
      // now, then speak the real result out of band when the work lands.
      if(!controller.signal.aborted)for(const callId of ids)deliverToolResult(callId,COMMENTARY);
      const text=String(await work).slice(0,2000);
      recordHistory('result',text);
      recentResults.set(key,{output:text,at:Date.now()});
      entry.status='done';entry.output=text;entry.endedAt=Date.now();
      if(!controller.signal.aborted)sendCommentary(text);
      return;
     }
     const text=String(raced??'');
     // Wrapper change: the fast path records the result just like the slow
     // path does — before this, a result that never got spoken left no trace.
     recordHistory('result',text);
     recentResults.set(key,{output:text,at:Date.now()});
     entry.status='done';entry.output=text;entry.endedAt=Date.now();
     if(!controller.signal.aborted)for(const callId of ids)deliverToolResult(callId,text);
    }).finally(()=>clearTimeout(deadlineTimer));
   }
   upstream.on('open',()=>{
    upstream.send(JSON.stringify({action:'attach_session',memory_scope:'session',delegation:{type:delegation}}));
    // Wrapper change: a half-open socket is indistinguishable from a quiet call.
    // Ping it so a dead path is noticed (close/error) instead of looking live
    // until the user speaks and nothing happens.
    keepAlive=setInterval(()=>{try{if(upstream.readyState===WebSocket.OPEN)upstream.ping();}catch{}},25000);
    keepAlive.unref?.();
   });
   upstream.on('message',(bytes,binary)=>{
    try{
     if(binary){if(browser.readyState===WebSocket.OPEN)browser.send(bytes,{binary:true});return;}
     const raw=JSON.parse(bytes.toString());
     // Barge-in diagnostics: whether MOSS saw the user speak while it was
     // talking, and whether it stopped playback in response.
     if(raw.action==='response.audio.started')speaking=true;
     if(raw.action==='response.audio.stop'||raw.action==='response.ended')speaking=false;
     if(['response.audio.started','response.audio.stop','response.interrupted'].includes(raw.action)||(speaking&&raw.action==='input.speech.started'))dbg('bargein-trace',{action:raw.action});
     if(raw.action==='input.transcript.done'){recordHistory('user',raw.data?.text);turnOpen=true;turnSawTool=false;}
     if(raw.action==='output.transcript.done'){recordHistory('assistant',raw.data?.text);maybeFlagInline(raw.data?.text);}
     if(raw.action==='session.delegation.created')recordHistory('task',raw.data?.objective);
     if(raw.action==='response.function_call_arguments.done'&&raw.data&&raw.data.name==='dsh_tasks'){
       noteToolCall();
      const callId=raw.data.call_id;
      deliverToolResult(callId,statusText());
      flushResponseCreate();
      return;
     }
     if(raw.action==='response.function_call_arguments.done'&&raw.data&&raw.data.name==='dsh_task'){
      handleHostTool(raw.data);
      return;
     }
     if(raw.action==='conversation.item.created'&&raw.data&&raw.data.item&&raw.data.item.call_id){
      // Wrapper change: only the echo of our own function_call_output item may
      // open the speak gate. MOSS can echo the function_call item too (common
      // for OpenAI-Realtime-style protocols); treating that as the ack fired
      // response.create before the tool output had even been submitted — the
      // model would answer without the result, and the real speak request then
      // competed with a stale one. A late echo after the forced fallback is
      // likewise ignored (the pending delivery already settled), so a result
      // is never announced twice.
      const item=raw.data.item;
      const pending=item.type==='function_call_output'?pendingAcks.get(item.call_id):null;
      if(pending){
       clearTimeout(pending.timer);pendingAcks.delete(item.call_id);
       confirmed.add(item.call_id);
       flushResponseCreate();
      }
     }
     if(raw.action==='response.function_call.cancel_requested'&&raw.data){
      // Wrapper change: cancel is scoped to one call. Aborting every in-flight
      // task here used to kill unrelated work when MOSS cancelled a single one.
      const cancelledId=raw.data.call_id;
      let matched=false;
      for(const [key,entry] of [...inflight]){
       if(!entry.callIds.has(cancelledId))continue;
       matched=true;entry.controller.abort();
       if(entry.callIds.size<=1){inflight.delete(key);}else{entry.callIds.delete(cancelledId);}
      }
      dbg('cancel-requested',{callId:cancelledId,matched});
      taskStatus(cancelledId,'cancelled');
      return;
     }
     if(bridge){
      bridge.handle(raw);
      if(raw.action==='session.delegation.created'&&typeof raw.data?.delegation?.id==='string'){
       const id=raw.data.delegation.id;
       delegationIds.add(id);
       if(!titles.has(id))titles.set(id,shortTitle(raw.data.objective));
       taskStatus(id,'queued');
      }
      if(raw.action==='session.delegation.cancelled')taskStatus(raw.data?.delegation_id,'cancelled');
      if(['session.thinking.appended','session.commentary.appended'].includes(raw.action)){
       const receipt=receipts.get(raw.data?.client_event_id);
       if(receipt){receipts.delete(raw.data.client_event_id);taskStatus(receipt.id,receipt.status);}
      }
     }
     if(raw.action==='error'&&!attached){
      const err=raw.data?.error||{};
      sendFailure({code:'MOSS_'+(err.code||'ERROR'),message:`MOSS 在建立会话时返回错误${err.code?' '+err.code:''}${err.message?'：'+err.message:''}。检查插件配置 model/mossUrl 与 key，运行 npm run doctor 复检。`});
      return;
     }
     const event=filterEvent(raw);if(!event)return;
     if(event.action==='session_attached'){
      attached=true;clearTimeout(attachTimer);
      // Wrapper change: the Host may force its own session policy (instructions
      // and persona) right after attach, before any user audio is accepted.
      if(instructions||persona||typeof run==='function'){
       const session={};if(instructions)session.instructions=instructions;if(persona)session.persona=persona;
       if(typeof run==='function')session.tools=[HOST_TOOL,HOST_STATUS_TOOL];
       upstream.send(JSON.stringify({action:'session.update',session}));
      }
     }
     if(event.action.startsWith('session.delegation.')||event.action.endsWith('.appended'))return;
     if(browser.readyState===WebSocket.OPEN)browser.send(JSON.stringify(event).split(apiKey).join('[redacted]'));
    }catch(error){dbg('dispatch-error',{message:String(error&&error.message||error)});notify({code:'RELAY_PROTOCOL',message:'本地中继忽略了 MOSS 的一条消息（通话继续）：'+(error&&error.message||error)+'。详见插件调试日志（vendor/.relay-debug.jsonl 或 DSH_MOSS_RELAY_DEBUG_LOG）。'});}
   });
   browser.on('message',(bytes,binary)=>{
    try{
     if(!attached||upstream.readyState!==WebSocket.OPEN)throw Error('NOT_ATTACHED');
     if(!binary){
      const event=validateRequest(JSON.parse(bytes.toString()));
      if(!browserActions.has(event.action))throw Error('EVENT_NOT_ALLOWED');
      // Did the page acknowledge an interruption? Pairs with bargein-trace:
     // response.audio.stop without playback.stopped means the page never
     // stopped its local playback.
     if(event.action==='playback.stopped')dbg('playback-stopped',{runId:event.run_id});
     if(event.action==='session.update'&&event.session&&Array.isArray(event.session.tools)&&typeof run==='function'){
       // Wrapper change: the relay owns the function tools. A page-supplied
       // tool the relay does not implement would be called by MOSS and never
       // answered, leaving the call waiting until timeout, so it is dropped.
       const dropped=event.session.tools.filter(tool=>tool&&!['dsh_task','dsh_tasks'].includes(tool.name)).map(tool=>tool.name);
       if(dropped.length)dbg('tools-dropped',{names:dropped.slice(0,8)});
       event.session.tools=[HOST_TOOL,HOST_STATUS_TOOL];
      }
      upstream.send(JSON.stringify(event));
     }
     else upstream.send(bytes,{binary:true});
    }catch(error){dbg('browser-input-error',{message:String(error&&error.message||error)});notify({code:'RELAY_PROTOCOL',message:'本地中继忽略了页面的一条消息（通话继续）：'+(error&&error.message||error)+'。详见插件调试日志（vendor/.relay-debug.jsonl 或 DSH_MOSS_RELAY_DEBUG_LOG）。'});}
   });
   upstream.on('unexpected-response',(request,response)=>{
    dbg('upstream-http',{statusCode:response.statusCode,where:address.origin+address.pathname});
    try{response.resume?.()}catch{}
    sendFailure(describeUpstreamFailure({statusCode:response.statusCode,url:address.href}));
   });
   upstream.on('close',(code,reason)=>{
    const text=reason?.toString?.()??String(reason??'');
    dbg('upstream-close',{code,reason:text});
    if(attached)sendFailure({code:'MOSS_CLOSED',message:`与 MOSS 的连接中断（${code}${text?'，'+text:''}）：检查网络后重新开始通话；运行 npm run doctor 可复检。`});
    else sendFailure(describeUpstreamFailure({closeCode:code,reason:text,url:address.href}));
   });
   upstream.on('error',error=>{
    dbg('upstream-error',{message:String(error&&error.message||error),code:error?.code});
    sendFailure(describeUpstreamFailure({errorCode:error?.code,reason:error?.message,url:address.href}));
   });
   browser.on('close',(code,reason)=>{dbg('browser-close',{code,reason:reason?.toString?.()??String(reason)});stop();});
   browser.on('error',stop);
  });
 }catch(error){
  // An exception here used to leave the client hanging on a half-open upgrade.
  dbg('upgrade-error',{message:String(error&&error.message||error)});
  try{socket.destroy();}catch{}
 }
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(Number(bind.port||80),bind.hostname.replace(/[\[\]]/g,''),resolve);});
 const port=server.address().port;authority=`${bind.hostname}:${port}`;
 return {url:`http://${authority}/#${token}`,close(){return closePromise??=(async()=>{closing=true;const record=active;record?.stop();await record?.complete;await new Promise(r=>wss.close(r));await new Promise((r,j)=>server.close(e=>e?j(e):r()));if(cleanupError)throw cleanupError;})();}};
}
