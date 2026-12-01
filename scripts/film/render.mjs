// Render one or more chapters. Set QT_PLAYWRIGHT_CORE and FFMPEG to the local tools.
// Usage: node scripts/film/render.mjs <private capture directory> [first scene] [last scene]
// With all scenes present, "finish" joins them and creates the delivery encode and captions.
import assert from "node:assert/strict";
import { writeFileSync,mkdirSync,existsSync,statSync } from "node:fs";
import { resolve,join } from "node:path";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import sharp from "sharp";
import { story } from "./story.mjs";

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
if(process.argv[3]==="finish"){
  const list=story.map((_,i)=>"file '"+number(i)+".mp4'").join("\n");
  writeFileSync(join(build,"concat.txt"),list);
  const master=join(dir,"create-compete-connect-UHD.mp4");
  encode(["-f","concat","-safe","1","-i","concat.txt","-c","copy","-movflags","+faststart",master],undefined,build);
  encode(["-i",master,"-vf","scale=2560:1440:flags=lanczos","-c:v","libx264","-threads","4","-preset","fast","-crf","19","-pix_fmt","yuv420p","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-movflags","+faststart",join(dir,"explainer.mp4")]);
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
        const input=sharp(join(dir,key+".jpg"));
        const m=await input.metadata();
        // Crop to the actual PIN, excluding the development-only join address.
        if(key==="lobby")input.extract({left:0,top:Math.round(m.height*.19),width:m.width,height:Math.round(m.height*.59)});
        if(key==="answer")input.extract({left:0,top:Math.round(m.height*.23),width:m.width,height:Math.round(m.height*.60)});
        images.push("data:image/jpeg;base64,"+(await input.jpeg({quality:98}).toBuffer()).toString("base64"));
      }
      const artwork=await page.evaluate(async ({row,images})=>{
        const [chapter,,heading,copy,extra]=row;
        const decoded=await Promise.all(images.map(src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src})));
        const c=document.createElement("canvas");c.width=3840;c.height=2160;
        const g=c.getContext("2d");g.scale(2,2);
        const W=1920,H=1080,ink="#142C46",sea="#24476B",teal="#0F766E",sand="#F5F1E8",apricot="#F7EDDF",paper="#FCFBF8";
        const font=getComputedStyle(document.body).fontFamily;
        const brand=chapter==="Introduction"||chapter==="Closing";
        const split=chapter==="For Business"||chapter==="Community"||chapter==="Learning institutions";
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
          if(split){g.fillStyle="#0F766E20";for(let y=55;y<250;y+=15)for(let x=1590;x<1900;x+=15)g.fillRect(x,y,1.6,1.6)}
        }
        function drawImage(im,box){
          const [x,y,w,h]=box;const scale=Math.min(w/im.width,h/im.height,.5);const ww=scale*im.width,hh=scale*im.height;
          const l=x+(w-ww)/2,top=y+(h-hh)/2;g.save();g.shadowColor="#142C4627";g.shadowBlur=30;g.shadowOffsetY=13;rect(l-1,top-1,ww+2,hh+2,15,dark?"#688495":"#DADFD9");g.restore();
          g.save();g.beginPath();g.roundRect(l,top,ww,hh,14);g.clip();g.drawImage(im,l,top,ww,hh);g.restore();
        }
        const sequence=[];
        for(let n=0;n<Math.max(1,decoded.length);n++){
          base();
          if(!brand){const box=split?[810,160,1040,805]:[98,308,1724,683];drawImage(decoded[n],box)}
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
          if(split){const bottom=words(heading,77,368,705,81,86,ink,800);
            rect(80,bottom+48,83,6,2,teal);words(copy,80,bottom+128,675,40,57,sea);
          }else{
            words(heading,76,204,1780,76,82,dark?paper:ink,790);
            words(copy,80,274,1770,35,42,dark?sand:sea,520);
          }
        }
        return {sequence,title:c.toDataURL("image/png").split(",")[1]};
      },{row,images});
      const titleFile=join(build,number(i)+"-title.png");
      writeFileSync(titleFile,Buffer.from(artwork.title,"base64"));
      const count=artwork.sequence.length;
      // Allocate an exact integer number of output frames to each source action.
      const duration="floor((in+1)*"+frames+"/"+count+")-floor(in*"+frames+"/"+count+")";
      const filter="[0:v]zoompan=z='1+0.024*(1-cos(PI*on/"+frames+"))/2':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d='"+duration+"':s=3840x2160:fps=60,setsar=1[camera];"+
        "[camera][1:v]overlay=x=0:y='max(0,34*(1-min(t/0.5,1))^2)':format=auto,fade=t=in:st=0:d=0.22:color=0x24476B,"+
        "scale=out_color_matrix=bt709:flags=lanczos,format=yuv420p[film]";
      encode(["-f","image2pipe","-c:v","mjpeg","-i","pipe:0","-i",titleFile,"-filter_complex_threads","3","-filter_complex",filter,"-map","[film]","-frames:v",String(frames),"-r","60","-c:v","libx264","-threads","5","-preset","veryfast","-crf","16","-color_primaries","bt709","-color_trc","bt709","-colorspace","bt709","-an",clip(i)],Buffer.concat(artwork.sequence.map(v=>Buffer.from(v,"base64"))));
      assert.ok(existsSync(clip(i)));console.log("Rendered",i,row[2],row[1]+"s");
    }
  } finally {await browser.close()}
}
