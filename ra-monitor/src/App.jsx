import { useState, useRef } from "react";

const COLORS = { danger:"#E24B4A", warning:"#EF9F27", safe:"#1D9E75", info:"#378ADD", baseline:"#B4B2A9", purple:"#7F77DD" };

function generatePatientA() {
  const baseHR=65, baseHRV=34, baseSteps=6800, baseTemp=36.6;
  return Array.from({length:30},(_,i)=>{
    const d=i+1, intensity=d>=8?Math.min((d-8)/12,1):0, n=()=>(Math.random()-0.5)*2;
    const msiNoise=(Math.random()-0.5)*0.8;
    const msi=parseFloat(Math.min(10,Math.max(0,2+intensity*7+msiNoise)).toFixed(1));
    const entropyNoise=(Math.random()-0.5)*5;
    const movementEntropy=parseFloat(Math.max(10,Math.min(95,78-intensity*45+entropyNoise)).toFixed(1));
    const minsToFluid=Math.round(5+intensity*55+(Math.random()-0.5)*5);
    return { day:d, date:new Date(2025,3,1+i).toLocaleDateString("en-GB",{day:"2-digit",month:"short"}),
      hr:Math.round(baseHR+intensity*11+n()), hrv:Math.round(baseHRV-intensity*8+n()),
      steps:Math.round(baseSteps-intensity*3200+n()*200), temp:parseFloat((baseTemp+intensity*0.4+n()*0.05).toFixed(1)),
      anomalyScore:parseFloat(Math.min(2+intensity*8,10).toFixed(1)),
      msi, movementEntropy, minsToFluid };
  });
}

function generatePatientB() {
  const baseHR=62, baseHRV=38, baseSteps=7200, baseTemp=36.5;
  return Array.from({length:30},(_,i)=>{
    const d=i+1, spike=d===12?1:d===13?0.5:d===11?0.3:0, n=()=>(Math.random()-0.5)*2;
    const msiNoise=(Math.random()-0.5)*0.6;
    const msi=parseFloat(Math.min(10,Math.max(0,2+spike*3+msiNoise)).toFixed(1));
    const entropyNoise=(Math.random()-0.5)*5;
    const movementEntropy=parseFloat(Math.max(10,Math.min(95,76-spike*15+entropyNoise)).toFixed(1));
    const minsToFluid=Math.round(6+spike*12+(Math.random()-0.5)*3);
    return { day:d, date:new Date(2025,3,1+i).toLocaleDateString("en-GB",{day:"2-digit",month:"short"}),
      hr:Math.round(baseHR+spike*14+n()), hrv:Math.round(baseHRV-spike*9+n()),
      steps:Math.round(baseSteps-spike*2800+n()*200), temp:parseFloat((baseTemp+spike*0.3+n()*0.05).toFixed(1)),
      anomalyScore:parseFloat(Math.min(1.5+spike*6,10).toFixed(1)),
      msi, movementEntropy, minsToFluid };
  });
}

const PATIENTS = {
  "RA-2847":{ id:"RA-2847", name:"Patient A", age:42, gender:"F", diagnosis:"Rheumatoid Arthritis", diagnosisYear:2021,
    therapy:"Methotrexate 15mg/week", status:"anomaly", statusLabel:"Alert", lastVisit:"12 Mar 2025",
    data:generatePatientA(), baseline:{hr:65,hrv:34,steps:6800,temp:36.6} },
  "RA-1193":{ id:"RA-1193", name:"Patient B", age:55, gender:"M", diagnosis:"Rheumatoid Arthritis", diagnosisYear:2018,
    therapy:"Adalimumab 40mg/2weeks", status:"stable", statusLabel:"Stable", lastVisit:"28 Mar 2025",
    data:generatePatientB(), baseline:{hr:62,hrv:38,steps:7200,temp:36.5} },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{
    --bg:#F7F6F3;--surface:#fff;--surface2:#F0EEE9;
    --border:rgba(0,0,0,.08);--border-strong:rgba(0,0,0,.15);
    --text:#1A1917;--text2:#6B6966;--text3:#A09D99;
    --accent:#7F77DD;--accent-light:#EEEDFE;
    --danger:#E24B4A;--warning:#BA7517;--warning-light:#FAEEDA;
    --success:#1D9E75;--success-light:#E1F5EE;
    --info:#185FA5;--info-light:#E6F1FB;
    --r:10px;--rl:14px;--font:'DM Sans',sans-serif;--mono:'DM Mono',monospace;
  }
  body{font-family:var(--font);background:var(--bg);color:var(--text);font-size:14px;line-height:1.5}
  .app{min-height:100vh;display:flex;flex-direction:column}
  .nav{background:var(--surface);border-bottom:1px solid var(--border);padding:0 24px;height:52px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
  .nav-brand{font-size:15px;font-weight:600;letter-spacing:-.3px;display:flex;align-items:center;gap:8px}
  .nav-dot{width:8px;height:8px;border-radius:50%;background:var(--accent)}
  .nav-user{font-size:12px;color:var(--text2);display:flex;align-items:center;gap:8px}
  .nav-avatar{width:28px;height:28px;border-radius:50%;background:var(--accent-light);color:var(--accent);font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center}
  .login-wrap{flex:1;display:flex;align-items:center;justify-content:center;padding:24px}
  .login-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:36px 32px;width:100%;max-width:380px}
  .login-title{font-size:20px;font-weight:600;letter-spacing:-.4px;margin-bottom:4px}
  .login-sub{font-size:13px;color:var(--text2);margin-bottom:28px}
  .field{margin-bottom:14px}
  .field label{display:block;font-size:12px;font-weight:500;color:var(--text2);margin-bottom:5px}
  .field input{width:100%;padding:9px 12px;border:1px solid var(--border-strong);border-radius:var(--r);font-family:var(--font);font-size:14px;background:var(--bg);color:var(--text);outline:none;transition:border-color .15s}
  .field input:focus{border-color:var(--accent)}
  .btn-primary{width:100%;padding:10px;background:var(--text);color:#fff;border:none;border-radius:var(--r);font-family:var(--font);font-size:14px;font-weight:500;cursor:pointer;transition:opacity .15s}
  .btn-primary:hover{opacity:.85}
  .login-hint{font-size:11px;color:var(--text3);text-align:center;margin-top:14px;font-family:var(--mono)}
  .login-err{font-size:12px;color:var(--danger);margin-top:8px;text-align:center}
  .page{padding:24px;max-width:900px;margin:0 auto;width:100%}
  .page-title{font-size:18px;font-weight:600;letter-spacing:-.3px;margin-bottom:4px}
  .page-sub{font-size:13px;color:var(--text2);margin-bottom:24px}
  .patient-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
  .patient-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:18px;cursor:pointer;transition:border-color .15s,transform .1s}
  .patient-card:hover{border-color:var(--accent);transform:translateY(-1px)}
  .pc-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px}
  .pc-name{font-size:14px;font-weight:600}
  .pc-meta{font-size:11px;color:var(--text2);margin-top:2px}
  .badge{font-size:11px;font-weight:500;padding:3px 9px;border-radius:20px}
  .badge-warn{background:var(--warning-light);color:var(--warning)}
  .badge-ok{background:var(--success-light);color:var(--success)}
  .pc-hint{font-size:11px;color:var(--text3)}
  .dash-header{background:var(--surface);border-bottom:1px solid var(--border);padding:16px 24px;display:flex;justify-content:space-between;align-items:center}
  .dh-name{font-size:16px;font-weight:600;letter-spacing:-.3px}
  .dh-meta{font-size:12px;color:var(--text2);margin-top:2px}
  .dh-right{display:flex;align-items:center;gap:10px}
  .btn-back{background:none;border:1px solid var(--border-strong);border-radius:var(--r);padding:6px 12px;font-family:var(--font);font-size:12px;color:var(--text2);cursor:pointer}
  .btn-back:hover{background:var(--surface2)}
  .dash-body{padding:20px 24px;max-width:900px;margin:0 auto;width:100%}
  .time-row{display:flex;align-items:center;gap:8px;margin-bottom:20px;flex-wrap:wrap}
  .time-label{font-size:12px;color:var(--text2);margin-right:4px}
  .time-btn{background:none;border:1px solid var(--border-strong);border-radius:20px;padding:4px 12px;font-family:var(--font);font-size:12px;color:var(--text2);cursor:pointer;transition:all .15s}
  .time-btn.active{background:var(--accent);border-color:var(--accent);color:#fff}
  .metrics-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-bottom:20px}
  .metric-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:14px 16px}
  .mc-label{font-size:11px;color:var(--text2);margin-bottom:6px;letter-spacing:.02em}
  .mc-val{font-size:22px;font-weight:600;letter-spacing:-.5px;font-family:var(--mono)}
  .mc-delta{font-size:11px;margin-top:4px}
  .delta-up,.delta-down{color:var(--danger)}
  .delta-ok{color:var(--success)}
  .chart-card{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:18px;margin-bottom:14px}
  .chart-title{font-size:13px;font-weight:500;margin-bottom:4px}
  .chart-sub{font-size:11px;color:var(--text2);margin-bottom:14px}
  .chart-axis{display:flex;justify-content:space-between;margin-top:4px}
  .chart-axis span{font-size:10px;color:var(--text3);font-family:var(--mono)}
  .alert{border-radius:var(--r);padding:14px 16px;margin-bottom:14px}
  .alert-warn{background:var(--warning-light);border:1px solid #EF9F27}
  .alert-title{font-size:13px;font-weight:600;color:var(--warning);margin-bottom:4px}
  .alert-body{font-size:12px;color:var(--warning);line-height:1.6}
  .ai-section{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:18px;margin-bottom:14px}
  .ai-header{font-size:13px;font-weight:500;margin-bottom:12px;display:flex;align-items:center;gap:6px}
  .ai-dot{width:6px;height:6px;border-radius:50%;background:var(--accent)}
  .ai-row{display:flex;gap:12px;align-items:center}
  .ai-input{flex:1;padding:8px 12px;border:1px solid var(--border-strong);border-radius:var(--r);font-family:var(--font);font-size:13px;background:var(--bg);color:var(--text);outline:none}
  .ai-input:focus{border-color:var(--accent)}
  .btn-ai{background:var(--accent);color:#fff;border:none;border-radius:var(--r);padding:8px 18px;font-family:var(--font);font-size:13px;font-weight:500;cursor:pointer;white-space:nowrap;transition:opacity .15s}
  .btn-ai:hover{opacity:.85}
  .btn-ai:disabled{opacity:.5;cursor:not-allowed}
  .ai-result{margin-top:16px}
  .ai-bubble{background:var(--info-light);border:1px solid rgba(24,95,165,.2);border-radius:var(--r);padding:14px 16px;margin-bottom:12px}
  .ai-bubble p{font-size:13px;color:#0C447C;line-height:1.7;margin:0}
  .ai-metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
  .aim-row{display:flex;justify-content:space-between;align-items:center;padding:7px 0;border-bottom:1px solid var(--border);font-size:12px}
  .aim-label{color:var(--text2)}
  .aim-val{font-weight:600;font-family:var(--mono)}
  .aim-danger{color:var(--danger)}
  .aim-warn{color:var(--warning)}
  .actions-row{display:flex;gap:8px;flex-wrap:wrap}
  .btn-sec{background:var(--surface);border:1px solid var(--border-strong);border-radius:var(--r);padding:7px 14px;font-family:var(--font);font-size:12px;color:var(--text);cursor:pointer}
  .btn-sec:hover{background:var(--surface2)}
  .ai-footer{font-size:11px;color:var(--text3);margin-top:12px;line-height:1.6;border-top:1px solid var(--border);padding-top:10px}
  .spinner{display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;vertical-align:middle;margin-right:6px}
  @keyframes spin{to{transform:rotate(360deg)}}
  @media(max-width:600px){
    .metrics-grid{grid-template-columns:1fr 1fr}
    .patient-grid{grid-template-columns:1fr}
    .ai-metrics{grid-template-columns:1fr}
  }
`;

function getSegmentColor(val, baseline, metric) {
  const inv = metric==="hrv"||metric==="steps";
  const ratio = inv ? (baseline-val)/baseline : (val-baseline)/baseline;
  if(ratio>0.1) return COLORS.danger;
  if(ratio>0.05) return COLORS.warning;
  return COLORS.safe;
}

function MiniChart({data, metric, status}) {
  const vals = data.map(d=>d[metric]);
  const min=Math.min(...vals), max=Math.max(...vals);
  const W=200,H=44,pad=2,xStep=(W-pad*2)/(vals.length-1),yRange=max-min||1;
  const toY=v=>H-pad-((v-min)/yRange)*(H-pad*2);
  const pts=vals.map((v,i)=>[pad+i*xStep,toY(v)]);
  const d=pts.map((p,i)=>(i===0?`M${p[0]},${p[1]}`:`L${p[0]},${p[1]}`)).join(" ");
  const color=status==="anomaly"?COLORS.danger:COLORS.safe;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:H,display:"block",marginBottom:8}}>
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r="3" fill={color}/>
    </svg>
  );
}

function SignalChart({data, metric, label, unit, baseline, eventDayIndex}) {
  const [hovered,setHovered]=useState(null);
  const svgRef=useRef(null);
  const vals=data.map(d=>d[metric]);
  const minV=Math.min(...vals,baseline)*0.92, maxV=Math.max(...vals,baseline)*1.08;
  const yRange=maxV-minV, rawStep=yRange/3;
  const mag=Math.pow(10,Math.floor(Math.log10(rawStep)));
  const tickStep=Math.ceil(rawStep/mag)*mag, tickMin=Math.ceil(minV/tickStep)*tickStep;
  const yTicks=[];
  for(let t=tickMin;t<=maxV;t+=tickStep) yTicks.push(Math.round(t));
  const W=800,H=130,padL=48,padR=8,padT=16,padB=6;
  const innerW=W-padL-padR, innerH=H-padT-padB;
  const xStep=vals.length>1?innerW/(vals.length-1):innerW;
  const toX=i=>padL+i*xStep;
  const toY=v=>padT+innerH-((v-minV)/(maxV-minV))*innerH;
  const baseY=toY(baseline);
  const pts=vals.map((v,i)=>[toX(i),toY(v)]);
  const segments=pts.slice(0,-1).map((p,i)=>({
    x1:p[0],y1:p[1],x2:pts[i+1][0],y2:pts[i+1][1],
    color:getSegmentColor((vals[i]+vals[i+1])/2,baseline,metric)
  }));
  const onMove=e=>{
    const svg=svgRef.current; if(!svg) return;
    const rect=svg.getBoundingClientRect();
    const relX=(e.clientX-rect.left)/rect.width*W;
    const idx=Math.round((relX-padL)/xStep);
    setHovered(data[Math.max(0,Math.min(idx,data.length-1))]);
  };
  const fmt=v=>metric==="steps"?v.toLocaleString("en-US"):v;
  return (
    <div className="chart-card">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div className="chart-title">{label}</div>
          <div className="chart-sub">Individual baseline: {fmt(baseline)} {unit}</div>
        </div>
        {hovered&&(
          <div style={{textAlign:"right",fontFamily:"var(--mono)",fontSize:12}}>
            <span style={{color:"var(--text2)"}}>{hovered.date} · </span>
            <span style={{fontWeight:600,color:getSegmentColor(hovered[metric],baseline,metric)}}>
              {fmt(hovered[metric])} {unit}
            </span>
          </div>
        )}
      </div>
      <div style={{width:"100%"}} onMouseLeave={()=>setHovered(null)}>
        <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} style={{width:"100%",display:"block",cursor:"crosshair"}} onMouseMove={onMove}>
          {yTicks.map(t=>{
            const y=toY(t);
            return <g key={t}>
              <line x1={padL} y1={y} x2={W-padR} y2={y} stroke="#E8E6E0" strokeWidth="1"/>
              <text x={padL-6} y={y} fontSize="9" fill="#A09D99" textAnchor="end" dominantBaseline="middle" fontFamily="monospace">{fmt(t)}</text>
            </g>;
          })}
          <line x1={padL} y1={baseY} x2={W-padR} y2={baseY} stroke="#B4B2A9" strokeWidth="1" strokeDasharray="4 4"/>
          <text x={padL-6} y={baseY} fontSize="9" fill="#7F77DD" textAnchor="end" dominantBaseline="middle" fontFamily="monospace">{fmt(baseline)}</text>
          {eventDayIndex!==null&&eventDayIndex>=0&&eventDayIndex<data.length&&(
            <g>
              <rect x={toX(eventDayIndex)-1} y={padT} width="2" height={innerH} fill={COLORS.info} opacity="0.6"/>
              <text x={toX(eventDayIndex)} y={padT-3} fontSize="8" fill={COLORS.info} textAnchor="middle" fontFamily="monospace">▼ {data[eventDayIndex]?.date}</text>
            </g>
          )}
          {segments.map((s,i)=><line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth="2.5" strokeLinecap="round"/>)}
          {pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={hovered?.day===data[i].day?5:2.5} fill={getSegmentColor(vals[i],baseline,metric)}/>)}
          {hovered&&(()=>{
            const idx=data.findIndex(d=>d.day===hovered.day);
            return idx>=0?<line x1={toX(idx)} y1={padT} x2={toX(idx)} y2={H-padB} stroke="#1A1917" strokeWidth="0.5" opacity="0.25"/>:null;
          })()}
        </svg>
      </div>
      <div className="chart-axis">
        <span>{data[0]?.date}</span>
        <span>{data[Math.floor(data.length/2)]?.date}</span>
        <span>{data[data.length-1]?.date}</span>
      </div>
    </div>
  );
}


// ── MORNING STIFFNESS CARD ────────────────────────────────────────────────────

function MorningStiffnessCard({data, eventDayIndex}) {
  const [hovered, setHovered] = useState(null);
  const svgRef = useRef(null);

  const vals = data.map(d => d.msi || 0);
  const baselineMSI = 2.0; // healthy baseline
  const W=800, H=120, padL=48, padR=8, padT=20, padB=6;
  const innerW=W-padL-padR, innerH=H-padT-padB;
  const xStep = vals.length>1 ? innerW/(vals.length-1) : innerW;
  const toX = i => padL+i*xStep;
  const toY = v => padT+innerH-((v/10)*innerH);
  const pts = vals.map((v,i)=>[toX(i),toY(v)]);

  const getMSIColor = v => v>=7?COLORS.danger:v>=4?COLORS.warning:COLORS.safe;

  const segments = pts.slice(0,-1).map((p,i)=>({
    x1:p[0],y1:p[1],x2:pts[i+1][0],y2:pts[i+1][1],
    color:getMSIColor((vals[i]+vals[i+1])/2)
  }));

  const onMove = e => {
    const svg=svgRef.current; if(!svg) return;
    const rect=svg.getBoundingClientRect();
    const relX=(e.clientX-rect.left)/rect.width*W;
    const idx=Math.round((relX-padL)/xStep);
    setHovered(data[Math.max(0,Math.min(idx,data.length-1))]);
  };

  const latestMSI = vals[vals.length-1];
  const avgMSI = (vals.reduce((s,v)=>s+v,0)/vals.length).toFixed(1);
  const latestEntropy = data[data.length-1]?.movementEntropy || 0;
  const latestMins = data[data.length-1]?.minsToFluid || 0;
  const msiColor = getMSIColor(latestMSI);

  return (
    <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:18,marginBottom:14}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
        <div>
          <div style={{fontSize:13,fontWeight:500,marginBottom:3}}>🌅 Morning Stiffness Index</div>
          <div style={{fontSize:11,color:"var(--text2)"}}>
            Derived from wrist accelerometer — first 30 min post-wake · baseline: 2.0 / 10
          </div>
        </div>
        {hovered ? (
          <div style={{textAlign:"right",fontFamily:"var(--mono)",fontSize:12}}>
            <span style={{color:"var(--text2)"}}>{hovered.date} · </span>
            <span style={{fontWeight:600,color:getMSIColor(hovered.msi)}}>{hovered.msi?.toFixed(1)} / 10</span>
          </div>
        ) : (
                    <div style={{display:"flex",gap:16,alignItems:"center"}}>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:10,color:"var(--text3)",marginBottom:2}}>TODAY</div>
              <div style={{fontSize:28,fontWeight:600,fontFamily:"var(--mono)",color:msiColor,letterSpacing:"-1px"}}>{latestMSI.toFixed(1)}</div>
              <div style={{fontSize:10,color:"var(--text3)"}}>/10</div>
            </div>
            <div style={{width:1,height:40,background:"var(--border-strong)",opacity:0.4}}/>
            <div style={{textAlign:"center"}}>
              <div style={{fontSize:10,color:"var(--text3)",marginBottom:2}}>AVG PERIOD</div>
              <div style={{fontSize:28,fontWeight:600,fontFamily:"var(--mono)",color:getMSIColor(parseFloat(avgMSI)),letterSpacing:"-1px"}}>{avgMSI}</div>
              <div style={{fontSize:10,color:"var(--text3)"}}>/10</div>
            </div>
          </div>
          )}
      </div>

      <div style={{width:"100%"}} onMouseLeave={()=>setHovered(null)}>
        <svg ref={svgRef} viewBox={"0 0 800 120"} style={{width:"100%",display:"block",cursor:"crosshair"}} onMouseMove={onMove}>
          {/* Y axis ticks 0,2,5,8,10 */}
          {[0,2,4,6,8,10].map(t=>{
            const y=toY(t);
            return <g key={t}>
              <line x1={padL} y1={y} x2={W-padR} y2={y} stroke="#E8E6E0" strokeWidth="1"/>
              <text x={padL-6} y={y} fontSize="9" fill="#A09D99" textAnchor="end" dominantBaseline="middle" fontFamily="monospace">{t}</text>
            </g>;
          })}
          {/* Baseline */}
          <line x1={padL} y1={toY(baselineMSI)} x2={W-padR} y2={toY(baselineMSI)} stroke="#B4B2A9" strokeWidth="1" strokeDasharray="4 4"/>
          <text x={padL-6} y={toY(baselineMSI)} fontSize="9" fill="#7F77DD" textAnchor="end" dominantBaseline="middle" fontFamily="monospace">{baselineMSI}</text>
          {/* Threshold zone 4+ = moderate, 7+ = severe */}
          <rect x={padL} y={toY(7)} width={innerW} height={toY(4)-toY(7)} fill="#E24B4A" opacity="0.05"/>
          <rect x={padL} y={toY(4)} width={innerW} height={toY(10)-toY(4)+padB} fill="#EF9F27" opacity="0.04"/>
          <text x={W-padR-2} y={toY(7)-3} fontSize="8" fill={COLORS.danger} textAnchor="end" fontFamily="monospace" opacity="0.7">severe ≥7</text>
          <text x={W-padR-2} y={toY(4)-3} fontSize="8" fill={COLORS.warning} textAnchor="end" fontFamily="monospace" opacity="0.7">moderate ≥4</text>
          {/* Event marker */}
          {eventDayIndex!==null&&eventDayIndex>=0&&eventDayIndex<data.length&&(
            <g>
              <rect x={toX(eventDayIndex)-1} y={padT} width="2" height={innerH} fill={COLORS.info} opacity="0.6"/>
              <text x={toX(eventDayIndex)} y={padT-3} fontSize="8" fill={COLORS.info} textAnchor="middle" fontFamily="monospace">▼ {data[eventDayIndex]?.date}</text>
            </g>
          )}
          {/* Colored segments */}
          {segments.map((s,i)=><line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth="2.5" strokeLinecap="round"/>)}
          {/* Dots */}
          {pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={hovered?.day===data[i].day?5:2.5} fill={getMSIColor(vals[i])}/>)}
          {/* Crosshair */}
          {hovered&&(()=>{
            const idx=data.findIndex(d=>d.day===hovered.day);
            return idx>=0?<line x1={toX(idx)} y1={padT} x2={toX(idx)} y2={H-padB} stroke="#1A1917" strokeWidth="0.5" opacity="0.25"/>:null;
          })()}
        </svg>
      </div>
      <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}>
        <span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{data[0]?.date}</span>
        <span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{data[Math.floor(data.length/2)]?.date}</span>
        <span style={{fontSize:10,color:"var(--text3)",fontFamily:"var(--mono)"}}>{data[data.length-1]?.date}</span>
      </div>
      <div style={{marginTop:12,background:"var(--bg)",borderRadius:"var(--r)",padding:"10px 14px",fontSize:12,color:"var(--text2)",lineHeight:1.7}}>
        <strong style={{color:"var(--text)",fontSize:12}}>How it works · </strong>
        Accelerometer data from the first 30 minutes after wake-up is processed to extract movement entropy (fluidity) and time to first sustained fluid movement. These are combined into the MSI (0–10). Unlike questionnaires, this is an objective, daily, passively collected measure — enabling clinicians to track treatment response over time without relying on patient recall.
      </div>
    </div>
  );
}

function LoginScreen({onLogin}) {
  const [user,setUser]=useState(""), [pass,setPass]=useState(""), [err,setErr]=useState("");
  const submit=()=>{ if(user==="dr.rossi"&&pass==="demo2025") onLogin(); else setErr("Invalid credentials. Please try again."); };
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
          <div style={{width:36,height:36,borderRadius:10,background:"#EEEDFE",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7F77DD" strokeWidth="2" strokeLinecap="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div className="login-title">RA Monitor</div>
        </div>
        <p className="login-sub">Access restricted to authorised clinical staff.</p>
        <div className="field"><label>Username</label><input value={user} onChange={e=>setUser(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
        <div className="field"><label>Password</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()}/></div>
        <button className="btn-primary" onClick={submit}>Sign in</button>
        {err&&<p className="login-err">{err}</p>}
        <p className="login-hint">demo: dr.rossi / demo2025</p>
      </div>
    </div>
  );
}

function PatientList({onSelect}) {
  return (
    <div className="page">
      <p className="page-title">Your patients</p>
      <p className="page-sub">Select a patient to view their longitudinal wearable monitoring.</p>
      <div className="patient-grid">
        {Object.values(PATIENTS).map(p=>(
          <div key={p.id} className="patient-card" onClick={()=>onSelect(p.id)}>
            <div className="pc-header">
              <div>
                <div className="pc-name">{p.name} · <span style={{fontFamily:"var(--mono)",fontWeight:400}}>{p.id}</span></div>
                <div className="pc-meta">{p.gender}, {p.age} yrs · {p.diagnosis} · since {p.diagnosisYear}</div>
              </div>
              <span className={`badge ${p.status==="anomaly"?"badge-warn":"badge-ok"}`}>{p.statusLabel}</span>
            </div>
            <MiniChart data={p.data} metric="hr" status={p.status}/>
            <div className="pc-hint">
              {p.status==="anomaly"?"Nocturnal HR ↑ progressive trend — possible developing flare":"Isolated event 18d ago · full recovery · parameters stable"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Dashboard({patientId, onBack}) {
  const p=PATIENTS[patientId];
  const [winSize,setWinSize]=useState(14);
  const [loading,setLoading]=useState(false);
  const [aiResult,setAiResult]=useState(null);
  const [prompt,setPrompt]=useState(`Analyse the physiological signals of the last 14 days for this patient with ${p.diagnosis}.`);
  const [eventInput,setEventInput]=useState("");
  const [eventDayIdx,setEventDayIdx]=useState(null);
  const [eventErr,setEventErr]=useState("");
  const [daysBefore,setDaysBefore]=useState(10);
  const [daysAfter,setDaysAfter]=useState(4);

  const resolveEvent=()=>{
    if(!eventInput.trim()){setEventDayIdx(null);setEventErr("");return;}
    const q=eventInput.trim().toLowerCase();
    const idx=p.data.findIndex(d=>d.date.toLowerCase().includes(q));
    if(idx===-1){setEventErr(`No data found for "${eventInput}". Try: 20 Apr`);setEventDayIdx(null);}
    else{setEventDayIdx(idx);setEventErr("");}
  };

  const computeData=()=>{
    if(eventDayIdx!==null){
      const start=Math.max(0,eventDayIdx-daysBefore);
      const end=Math.min(p.data.length,eventDayIdx+daysAfter+1);
      return {slice:p.data.slice(start,end),eventInSlice:eventDayIdx-start};
    }
    return {slice:p.data.slice(-winSize),eventInSlice:null};
  };

  const {slice:data,eventInSlice}=computeData();
  const latest=data[data.length-1];
  const hrDelta=((latest.hr-p.baseline.hr)/p.baseline.hr*100).toFixed(1);
  const hrvDelta=((latest.hrv-p.baseline.hrv)/p.baseline.hrv*100).toFixed(1);
  const stepsDelta=((latest.steps-p.baseline.steps)/p.baseline.steps*100).toFixed(1);
  const maxScore=Math.max(...data.map(d=>d.anomalyScore));

  const changeWindow=w=>{setWinSize(w);setAiResult(null);setPrompt(`Analyse the physiological signals of the last ${w} days for this patient with ${p.diagnosis}.`);};

  const callAI=async()=>{
    setLoading(true);setAiResult(null);
    const avgHR=(data.reduce((s,d)=>s+d.hr,0)/data.length).toFixed(1);
    const avgHRV=(data.reduce((s,d)=>s+d.hrv,0)/data.length).toFixed(1);
    const avgSteps=Math.round(data.reduce((s,d)=>s+d.steps,0)/data.length);
    /* POC: API disabled — enable in production with backend proxy
    const res=await fetch("https://api.anthropic.com/v1/messages",{...});
    */
    await new Promise(r=>setTimeout(r,1200));
    const isFlare=p.status==="anomaly";
    const mockText=isFlare
      ?`Progressive pattern consistent with systemic inflammatory activation: nocturnal HR ${avgHR} bpm (+${hrDelta}% vs baseline), HRV ${Math.abs(hrvDelta)}% below baseline, activity down ${Math.abs(stepsDelta)}%. Morning Stiffness Index averaging ${(data.reduce((s,d)=>s+(d.msi||0),0)/data.length).toFixed(1)}/10 — above the clinical moderate threshold of 4/10 — with movement entropy declining and time to first fluid movement increasing. Signal deviation precedes reported symptom by ~12 days; pattern is physiologically distinct from an acute musculoskeletal event. Recommended: assess CRP/ESR, compare DAS28, review treatment plan. Final clinical judgement remains with the treating physician.`
      :`Single acute episode (HR ${avgHR} bpm, isolated spike) with full return to baseline within 2–3 days. HRV and activity normalised post-event. Morning Stiffness Index remained stable at ${(data.reduce((s,d)=>s+(d.msi||0),0)/data.length).toFixed(1)}/10, with preserved movement entropy — no progressive stiffening detected. Pattern consistent with a focal musculoskeletal event, not a systemic inflammatory flare. Standard monitoring at the next scheduled visit is recommended.`;
    setAiResult({text:mockText,avgHR,avgHRV,avgSteps:avgSteps.toLocaleString("en-US")});
    setLoading(false);
  };

  return (
    <>
      <div className="dash-header">
        <div>
          <div className="dh-name">{p.name} · <span style={{fontFamily:"var(--mono)",fontWeight:400,fontSize:14}}>{p.id}</span></div>
          <div className="dh-meta">{p.gender}, {p.age} yrs · {p.diagnosis} · {p.therapy} · last visit {p.lastVisit}</div>
        </div>
        <div className="dh-right">
          <span className={`badge ${p.status==="anomaly"?"badge-warn":"badge-ok"}`}>{p.statusLabel}</span>
          <button className="btn-back" onClick={onBack}>← Patients</button>
        </div>
      </div>

      <div className="dash-body">

        <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:"var(--rl)",padding:"14px 16px",marginBottom:16}}>
          <div style={{fontSize:12,fontWeight:500,marginBottom:8,color:"var(--text2)"}}>Patient-reported event date</div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap",marginBottom:eventDayIdx!==null?10:0}}>
            <input placeholder="Date of reported pain — e.g. 20 Apr" value={eventInput}
              onChange={e=>setEventInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&resolveEvent()}
              style={{flex:1,minWidth:200,padding:"7px 12px",border:"1px solid var(--border-strong)",borderRadius:"var(--r)",fontFamily:"var(--mono)",fontSize:12,background:"var(--bg)",color:"var(--text)",outline:"none"}}/>
            <button onClick={resolveEvent} style={{padding:"7px 16px",background:"var(--text)",color:"#fff",border:"none",borderRadius:"var(--r)",fontFamily:"var(--font)",fontSize:12,cursor:"pointer"}}>Search</button>
            {eventDayIdx!==null&&<button onClick={()=>{setEventDayIdx(null);setEventInput("");setEventErr("");}}
              style={{padding:"7px 12px",background:"none",border:"1px solid var(--border-strong)",borderRadius:"var(--r)",fontFamily:"var(--font)",fontSize:12,color:"var(--text2)",cursor:"pointer"}}>Clear</button>}
          </div>
          {eventErr&&<div style={{fontSize:11,color:"var(--danger)",marginBottom:8}}>{eventErr}</div>}
          {eventDayIdx!==null&&!eventErr&&(
            <>
              <div style={{fontSize:11,color:"var(--info)",marginBottom:10,fontFamily:"var(--mono)"}}>
                Event: {p.data[eventDayIdx].date} · showing {daysBefore} days before → {daysAfter} days after
              </div>
              <div style={{display:"flex",gap:20,flexWrap:"wrap"}}>
                <div style={{flex:1,minWidth:160}}>
                  <div style={{fontSize:11,color:"var(--text2)",marginBottom:4}}>Days before: <strong>{daysBefore}</strong></div>
                  <input type="range" min="3" max="20" value={daysBefore} step="1" onChange={e=>setDaysBefore(Number(e.target.value))} style={{width:"100%"}}/>
                </div>
                <div style={{flex:1,minWidth:160}}>
                  <div style={{fontSize:11,color:"var(--text2)",marginBottom:4}}>Days after: <strong>{daysAfter}</strong></div>
                  <input type="range" min="1" max="10" value={daysAfter} step="1" onChange={e=>setDaysAfter(Number(e.target.value))} style={{width:"100%"}}/>
                </div>
              </div>
            </>
          )}
        </div>

        {eventDayIdx===null&&(
          <div className="time-row">
            <span className="time-label">Time window:</span>
            {[7,14,21,30].map(w=><button key={w} className={`time-btn ${winSize===w?"active":""}`} onClick={()=>changeWindow(w)}>{w} days</button>)}
          </div>
        )}

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="mc-label">❤️ NOCTURNAL HR (AVG)</div>
            <div className="mc-val" style={{color:Math.abs(hrDelta)>8?COLORS.danger:Math.abs(hrDelta)>4?COLORS.warning:"var(--text)"}}>
              {(data.reduce((s,d)=>s+d.hr,0)/data.length).toFixed(1)} <span style={{fontSize:13}}>bpm</span>
            </div>
            <div className={`mc-delta ${hrDelta>4?"delta-up":hrDelta<-4?"delta-down":"delta-ok"}`}>
              {hrDelta>0?"+":""}{hrDelta}% vs baseline ({p.baseline.hr} bpm)
            </div>
          </div>
          <div className="metric-card">
            <div className="mc-label">〰️ HRV RMSSD (AVG)</div>
            <div className="mc-val" style={{color:hrvDelta<-12?COLORS.danger:hrvDelta<-6?COLORS.warning:"var(--text)"}}>
              {(data.reduce((s,d)=>s+d.hrv,0)/data.length).toFixed(1)} <span style={{fontSize:13}}>ms</span>
            </div>
            <div className={`mc-delta ${hrvDelta<-6?"delta-down":"delta-ok"}`}>
              {hrvDelta>0?"+":""}{hrvDelta}% vs baseline ({p.baseline.hrv} ms)
            </div>
          </div>
          <div className="metric-card">
            <div className="mc-label">👣 STEPS / DAY (AVG)</div>
            <div className="mc-val" style={{color:stepsDelta<-25?COLORS.danger:stepsDelta<-12?COLORS.warning:"var(--text)"}}>
              {(data.reduce((s,d)=>s+d.steps,0)/data.length/1000).toFixed(1)} <span style={{fontSize:13}}>k</span>
            </div>
            <div className={`mc-delta ${stepsDelta<-12?"delta-down":"delta-ok"}`}>
              {stepsDelta>0?"+":""}{stepsDelta}% vs baseline ({(p.baseline.steps/1000).toFixed(1)}k)
            </div>
          </div>
          <div className="metric-card">
            <div className="mc-label">⚡ ANOMALY SCORE</div>
            <div className="mc-val" style={{color:maxScore>=7?COLORS.danger:maxScore>=5?COLORS.warning:COLORS.safe}}>
              {maxScore} <span style={{fontSize:13}}>/10</span>
            </div>
            <div className="mc-delta" style={{color:"var(--text3)"}}>alert threshold: 5.0 · period peak</div>
          </div>
          <div className="metric-card" style={{borderColor: (data.reduce((s,d)=>s+(d.msi||0),0)/data.length)>=7?"#E24B4A":(data.reduce((s,d)=>s+(d.msi||0),0)/data.length)>=4?"#EF9F27":"#1D9E75", borderWidth:1.5}}>
            <div className="mc-label">🌅 MORNING STIFFNESS (AVG)</div>
            <div className="mc-val" style={{color:(data.reduce((s,d)=>s+(d.msi||0),0)/data.length)>=7?COLORS.danger:(data.reduce((s,d)=>s+(d.msi||0),0)/data.length)>=4?COLORS.warning:COLORS.safe}}>
              {(data.reduce((s,d)=>s+(d.msi||0),0)/data.length).toFixed(1)} <span style={{fontSize:13}}>/10</span>
            </div>
            <div className="mc-delta" style={{color:"var(--text3)"}}>MSI · accelerometer-derived</div>
          </div>
        </div>

        <MorningStiffnessCard data={data} eventDayIndex={eventInSlice}/>
        <SignalChart data={data} metric="hr" label="Nocturnal heart rate" unit="bpm" baseline={p.baseline.hr} eventDayIndex={eventInSlice}/>
        <SignalChart data={data} metric="hrv" label="Heart rate variability — RMSSD" unit="ms" baseline={p.baseline.hrv} eventDayIndex={eventInSlice}/>
        <SignalChart data={data} metric="steps" label="Daily physical activity" unit="steps" baseline={p.baseline.steps} eventDayIndex={eventInSlice}/>

        {p.status==="anomaly"&&(
          <div className="alert alert-warn">
            <div className="alert-title">⚠ Anomalous pattern detected — progressive onset</div>
            <div className="alert-body">
              Nocturnal HR exceeds 2σ above individual baseline for {winSize>=14?"6+":"3+"} consecutive days. HRV showing progressive decline. Physical activity reduced by {Math.abs(stepsDelta)}%. This pattern — gradual multi-day onset — is physiologically distinct from an acute musculoskeletal event (abrupt onset, recovery within 48–72h). Clinical evaluation recommended.
            </div>
          </div>
        )}

        <div className="ai-section">
          <div className="ai-header"><div className="ai-dot"/>AI clinical summary · decision support only</div>
          <div className="ai-row">
            <input className="ai-input" value={prompt} onChange={e=>setPrompt(e.target.value)}/>
            <button className="btn-ai" onClick={callAI} disabled={loading}>
              {loading?<><span className="spinner"/>Analysing…</>:"Generate summary"}
            </button>
          </div>
          {aiResult&&(
            <div className="ai-result">
              <div className="ai-bubble"><p>{aiResult.text}</p></div>
              <div className="ai-metrics">
                <div>
                  <div style={{fontSize:12,fontWeight:500,marginBottom:6,color:"var(--text2)"}}>Period metrics</div>
                  {[
                    ["Avg HR",`${aiResult.avgHR} bpm`,Math.abs(hrDelta)>8?"aim-danger":Math.abs(hrDelta)>4?"aim-warn":""],
                    ["Avg HRV",`${aiResult.avgHRV} ms`,Math.abs(hrvDelta)>12?"aim-danger":Math.abs(hrvDelta)>6?"aim-warn":""],
                    ["Avg steps/day",aiResult.avgSteps,Math.abs(stepsDelta)>25?"aim-danger":Math.abs(stepsDelta)>12?"aim-warn":""],
                    ["Baseline HR",`${p.baseline.hr} bpm`,""],
                    ["Baseline HRV",`${p.baseline.hrv} ms`,""],
                    ["Δ HR",`${hrDelta>0?"+":""}${hrDelta}%`,hrDelta>4?"aim-danger":""],
                    ["Δ HRV",`${hrvDelta>0?"+":""}${hrvDelta}%`,hrvDelta<-6?"aim-danger":""],
                    ["Δ Activity",`${stepsDelta>0?"+":""}${stepsDelta}%`,stepsDelta<-12?"aim-danger":""],
                  ].map(([l,v,c])=>(
                    <div key={l} className="aim-row">
                      <span className="aim-label">{l}</span>
                      <span className={`aim-val ${c}`}>{v}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{fontSize:12,fontWeight:500,marginBottom:6,color:"var(--text2)"}}>Suggested actions</div>
                  <div style={{background:"var(--bg)",borderRadius:"var(--r)",padding:"12px 14px",fontSize:12,color:"var(--text2)",lineHeight:1.8}}>
                    <div>· Assess CRP / ESR at next visit</div>
                    <div>· Compare with current DAS28 score</div>
                    <div>· Review treatment plan if confirmed</div>
                    <div>· Schedule close follow-up</div>
                  </div>
                  <div className="actions-row" style={{marginTop:10}}>
                    <button className="btn-sec">↓ Export PDF</button>
                    <button className="btn-sec">→ Add to patient record</button>
                  </div>
                </div>
              </div>
              <div className="ai-footer">
                This summary is generated by an AI system for clinical decision support only. It does not constitute a diagnosis or therapeutic recommendation. Final clinical judgement remains the exclusive responsibility of the treating physician. Synthetic data for demonstration purposes.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [screen,setScreen]=useState("login");
  const [patientId,setPatientId]=useState(null);
  return (
    <>
      <style>{css}</style>
      <div className="app">
        <nav className="nav">
          <div className="nav-brand"><div className="nav-dot"/>RA Monitor</div>
          {screen!=="login"&&(
            <div className="nav-user">
              <span>Dr. Rossi · Rheumatology</span>
              <div className="nav-avatar">GR</div>
            </div>
          )}
        </nav>
        {screen==="login"&&<LoginScreen onLogin={()=>setScreen("list")}/>}
        {screen==="list"&&<PatientList onSelect={id=>{setPatientId(id);setScreen("dashboard");}}/>}
        {screen==="dashboard"&&<Dashboard patientId={patientId} onBack={()=>setScreen("list")}/>}
      </div>
    </>
  );
}