// Render one or more chapters. Set QT_PLAYWRIGHT_CORE and FFMPEG to the local tools.
// Usage: node scripts/film/render.mjs <private capture directory> [first scene] [last scene]
// With all scenes present, "finish" joins them and creates the delivery encode and captions.
import assert from "node:assert/strict";
import { writeFileSync,mkdirSync,existsSync,statSync } from "node:fs";
import { resolve,join } from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
import { story, journeys } from "./story.mjs";

const dir=resolve(process.argv[2]), build=join(dir,"uhd");
assert.ok(!dir.toLowerCase().startsWith(process.cwd().toLowerCase()));
mkdirSync(build,{recursive:true});
const fps=60;
const ffmpeg=process.env.FFMPEG || "ffmpeg";
function encode(args,source,cwd){
  const proc=spawnSync(ffmpeg,["-y","-hide_banner","-loglevel","error",...args],{cwd,input:source,windowsHide:true,maxBuffer:64*1024*1024});
  if(proc.status!==0)throw Error(proc.stderr?.toString() || "Encoder unavailable");
}
const number=n=>String(n).padStart(2,"0");
const stamp=seconds=>new Date(seconds*1000).toISOString().slice(11,23);
const clip=i=>join(build,number(i)+".mp4");
function capture(key){
  const pickup=join(dir,"pickups",key+".jpg");
  return existsSync(pickup)?pickup:join(dir,key+".jpg");
}
if(process.argv[3]==="finish"){
  for(const [i,row] of story.entries()){
    const rendered=statSync(clip(i)).mtimeMs;
    for(const key of row[6])assert.ok(statSync(capture(key)).mtimeMs<=rendered,"Rerender scene "+i+" after updating "+key);
  }
  const list=story.map((_,i)=>"file '"+number(i)+".mp4'").join("\n");
  writeFileSync(join(build,"concat.txt"),list);
  const master=join(dir,"create-compete-connect-UHD.mp4");
  encode(["-f","concat","-safe","1","-i","concat.txt","-c","copy","-movflags","+faststart",master],undefined,build);
  encode(["-i",master,"-vf","scale=2560:1440:flags=lanczos","-c:v","libx264","-threads","4","-preset","veryfast","-crf","19","-pix_fmt","yuv420p","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-movflags","+faststart",join(dir,"explainer.mp4")]);
  for(const lang of ["en","sw"]){
    let t=0;
    const cues=story.map((row,i)=>{const start=t;t+=row[1];return (i+1)+"\n"+stamp(start)+" --> "+stamp(t)+"\n"+(lang==="en"?[row[2],row[3],row[4]].filter(Boolean).join(" "):row[5])+"\n";});
    const transcript = story.map(row => lang === "en" ? [row[2], row[3], row[4]].filter(Boolean).join(" ") : row[5]).join("\n\n");
    writeFileSync(join(dir,lang+".txt"),transcript+"\n");
    writeFileSync(join(dir,lang+".vtt"),"WEBVTT\n\n"+cues.join("\n"));
  }
  encode(["-ss","3","-i",master,"-frames:v","1","-vf","scale=1600:900:flags=lanczos","-c:v","libwebp","-quality","88",join(dir,"explainer.webp")]);
  console.log("Master bytes",statSync(master).size,"web bytes",statSync(join(dir,"explainer.mp4")).size);
} else {
  const {chromium}=createRequire(import.meta.url)(process.env.QT_PLAYWRIGHT_CORE || "playwright-core");
  const browser=await chromium.launch({channel:"chrome"});
  try {
    const page=await browser.newPage();
    await page.goto("http://127.0.0.1:3100/?lang=en",{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>document.fonts.ready);
    const first=Number(process.argv[3]||0),last=Number(process.argv[4]??story.length-1);
    for(let i=first;i<=last;i++){
      const row=story[i],shots=row[6],frames=row[1]*fps;
      const images=[];
      for(const key of shots){
        const input=sharp(capture(key));
        images.push("data:image/jpeg;base64,"+(await input.jpeg({quality:98}).toBuffer()).toString("base64"));
      }
      const artwork=await page.evaluate(async ({row,images,journey})=>{
        const [chapter,,heading,copy,extra]=row;
        const decoded=await Promise.all(images.map(src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src})));
        const c=document.createElement("canvas");c.width=3840;c.height=2160;
        const g=c.getContext("2d");g.scale(2,2);
        const W=1920,H=1080,ink="#142C46",sea="#24476B",teal="#0F766E",sand="#F5F1E8",apricot="#F7EDDF",paper="#FCFBF8";
        const font=getComputedStyle(document.body).fontFamily;
        const brand=chapter==="Introduction"||chapter==="Closing";
        const sideTitle=chapter==="Tournament operations" || chapter==="Results & spectators";
        const split=sideTitle||chapter==="For Business"||chapter==="Community"||chapter==="Learning institutions";
        const dark=brand||chapter==="Tournament operations"||chapter==="Results & spectators";
        function rect(x,y,w,h,r,fill){g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
        function words(value,x,y,max,size,line,color,weight=550){
          g.font=weight+" "+size+"px "+font;g.fillStyle=color;let buf="";
          for(const word of value.split(" ")){const next=buf?buf+" "+word:word;if(buf&&g.measureText(next).width>max){g.fillText(buf,x,y);y+=line;buf=word}else buf=next}
          if(buf)g.fillText(buf,x,y);return y;
        }
        function wordmark(x,y,light){
          g.font="850 42px "+font;g.fillStyle=light?paper:ink;g.fillText("Quizo",x,y);
          const width=g.measureText("Quizo").width+3;rect(x+width,y-39,83,47,0,light?teal:sea);g.fillStyle=paper;g.fillText("Tab",x+width+5,y);
        }
        function base(){
          const gradient=g.createLinearGradient(0,0,W,H);gradient.addColorStop(0,dark?ink:paper);gradient.addColorStop(1,dark?sea:sand);g.fillStyle=gradient;g.fillRect(0,0,W,H);
          g.save();g.strokeStyle=dark?"#83B9B24A":"#24476B20";g.lineWidth=1.2;
          for(let k=0;k<7;k++){g.beginPath();g.ellipse(1910,1120,330+k*68,220+k*34,-.38,0,2*Math.PI);g.stroke()}g.restore();
          if(chapter==="Tournament hosting"){rect(47,152,7,141,3,teal)}
          if(chapter==="Live quizzes"){rect(75,300,220,5,2,teal)}
          if(split){g.fillStyle="#0F766E20";for(let y=55;y<250;y+=15)for(let x=1590;x<1900;x+=15)g.fillRect(x,y,1.6,1.6)}
        }
        function drawImage(im,box,key){
          const [x,y,w,h]=box;const scale=Math.min(w/im.width,h/im.height,.5);const ww=scale*im.width,hh=scale*im.height;
          const l=x+(w-ww)/2,top=y+(h-hh)/2;g.save();g.shadowColor="#142C4627";g.shadowBlur=30;g.shadowOffsetY=13;rect(l-26,top-26,ww+52,hh+52,20,paper);g.restore();
          if(key==="editor" || key==="lobby"){
            // Continue the captured surface around edge-aligned labels and digits.
            const sample=document.createElement("canvas").getContext("2d");
            sample.drawImage(im,im.width-2,2,1,1,0,0,1,1);
            const [r,gc,b]=sample.getImageData(0,0,1,1).data;
            rect(l-24,top-24,ww+48,hh+48,16,"rgb("+r+","+gc+","+b+")");
          }
          g.save();g.beginPath();g.rect(l,top,ww,hh);g.clip();g.drawImage(im,l,top,ww,hh);g.restore();
        }
        const sequence=[];
        for(let n=0;n<Math.max(1,decoded.length,journey?.length || 0);n++){
          base();
          if(journey){
            // Each diagram follows a different real-world participation pattern.
            const event=heading==="Events and conferences", competition=heading==="Corporate competitions";
            function stroke(points,color,width=5){
              g.save();g.strokeStyle=color;g.lineWidth=width;g.lineCap="round";g.lineJoin="round";g.beginPath();
              points.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore();
            }
            for(let k=0;k<journey.length;k++){
              const y=222+k*207, active=k===n, color=active?teal:sea;
              const x=competition?1000: event?958:850+k*52;
              if(competition){
                // Parallel department lanes converge on a review point.
                stroke([[858,y+12],[905,y+12],[905,y+46],[962,y+46]],color);
                stroke([[858,y+81],[905,y+81],[905,y+46]],color);
              }else if(event){
                // A presenter, an answering handset, then a shared discussion.
                if(k===0){rect(x-102,y,74,55,7,color);stroke([[x-64,y+55],[x-64,y+75],[x-86,y+75],[x-42,y+75]],color)}
                if(k===1){rect(x-91,y-6,51,84,8,color);rect(x-84,y+3,37,54,3,paper);rect(x-70,y+65,9,4,2,paper)}
                if(k===2){rect(x-114,y+4,68,43,12,color);rect(x-79,y+42,55,36,10,teal)}
              }else{
                if(k<2)stroke([[x+28,y+70],[x+28,y+157],[x+80,y+157],[x+80,y+207]],"#87B8B2");
                rect(x,y+13,57,57,28,color);
              }
              const labelX=event||competition?x+22:x+90;
              words(journey[k][0],labelX,y+27,690,31,39,sea,600);
              words(journey[k][1],labelX,y+91,720,51,58,color,760);
              if(active)rect(labelX,y+115,88,5,2,teal);
            }
          }else if(!brand){
            if(sideTitle){const states={"judge":"Judge workspace","submitted":"Submitted for review","review":"Room host’s review queue","before-score":"Public standings • before approval","official":"Public standings • after approval","current-breakdown":"Approved round breakdown","guest-entry":"Spectator access","standings":"Separate completed championship","final-draw":"Organizer’s final draw"};words(states[row[6][n]]||"",845,152,970,34,42,paper,650)}
            const box=split?[844,182,952,716]:[130,358,1660,580];
            drawImage(decoded[n],box,row[6][n]);
          }
          if(!brand && !journey && decoded.length>1){const total=320,step=total/decoded.length;rect(800,1004,total,5,2,dark?"#526477":"#DADFD9");rect(800,1004,(n+1)*step,5,2,dark?"#87C5BC":teal)}
          sequence.push(c.toDataURL("image/jpeg",.97).split(",")[1]);
        }
        g.clearRect(0,0,W,H);wordmark(76,83,dark);
        if(brand){
          const last=chapter==="Closing";
          words(last?"Create. Compete.":"Make knowledge",86,352,1720,114,124,paper,800);
          words(last?"Connect.":"competitive.",86,476,1720,114,124,apricot,800);
          const message=last?copy:"Make engagement meaningful.";
          words(message,92,665,1610,68,78,paper,650);
          if(extra)words(extra,94,825,1430,39,52,paper);
          rect(94,948,312,7,2,"#7BBEB4");
        }else{
          words(chapter,1440,82,405,29,35,dark?sand:sea,650);
          if(split){const bottom=words(heading,77,368,690,75,82,dark?paper:ink,800);
            rect(80,bottom+48,83,6,2,teal);words(copy,80,bottom+128,675,39,54,dark?sand:sea);
          }else{
            words(heading,76,204,1780,76,82,dark?paper:ink,790);
            words(copy,80,274,1770,35,42,dark?sand:sea,520);
          }
        }
        return {sequence,title:c.toDataURL("image/png").split(",")[1]};
      },{row,images,journey:journeys[row[2]]});
      const titleFile=join(build,number(i)+"-title.png");
      writeFileSync(titleFile,Buffer.from(artwork.title,"base64"));
      // Hold the title and completed editor long enough to read both.
      if (row[2]==="Write the question") {
        artwork.sequence.unshift(...Array(4).fill(artwork.sequence[0]));
        artwork.sequence.push(...Array(3).fill(artwork.sequence.at(-1)));
      }
      const count=artwork.sequence.length;
      // Allocate an exact integer number of output frames to each source action.
      const duration="floor((in+1)*"+frames+"/"+count+")-floor(in*"+frames+"/"+count+")";
      const isBookend=row[0]==="Introduction"||row[0]==="Closing";
      const overlay=isBookend?
        "[1:v]split[upper][lower];[upper]crop=3840:1100:0:0[headline];[lower]crop=3840:1060:0:1100[detail];[camera][headline]overlay=x='-90*pow(max(0,1-t/0.72),3)':y=0[cover];[cover][detail]overlay=x=0:y='1100+55*pow(max(0,1-(t-0.25)/0.6),3)':enable='gte(t,0.25)':format=auto":
        "[camera][1:v]overlay=x='-44*pow(max(0,1-t/0.62),3)':y=0:format=auto";
      const filter="[0:v]zoompan=z='1+0.024*(1-cos(PI*on/"+frames+"))/2':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d='"+duration+"':s=3840x2160:fps=60,setsar=1[camera];"+
        overlay+",fade=t=in:st=0:d=0.22:color=0x24476B,"+
        "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p[film]";
      encode(["-f","image2pipe","-c:v","mjpeg","-i","pipe:0","-i",titleFile,"-filter_complex_threads","3","-filter_complex",filter,"-map","[film]","-frames:v",String(frames),"-r","60","-c:v","libx264","-threads","5","-preset","veryfast","-crf","16","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-an",clip(i)],Buffer.concat(artwork.sequence.map(v=>Buffer.from(v,"base64"))));
      assert.ok(existsSync(clip(i)));console.log("Rendered",i,row[2],row[1]+"s");
    }
  } finally {await browser.close()}
}
