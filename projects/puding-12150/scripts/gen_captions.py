import re, subprocess, json
out = subprocess.run(["ffmpeg","-i","voice/vo.wav","-af","silencedetect=noise=-40dB:d=0.25","-f","null","-"],capture_output=True,text=True).stderr
starts=[float(x) for x in re.findall(r"silence_start: ([\d.]+)",out)]
ends=[float(x) for x in re.findall(r"silence_end: ([\d.]+)",out)]
dur=56.282
segs=[]; cur=0.0
for s,e in zip(starts,ends):
    if s>cur: segs.append((cur,s))
    cur=e
segs.append((cur,dur-0.15))
words=open("voice/narasi.txt").read().split()
total_speech=sum(b-a for a,b in segs)
# assign each word a time proportional to speech segments, weighted by word length
weights=[len(w)+2 for w in words]; tw=sum(weights)
times=[]; acc=0.0
seg_idx=0; seg_used=0.0
for w,wt in zip(words,weights):
    span=total_speech*wt/tw
    # position acc within speech timeline -> real time
    def real(x):
        a=0.0
        for s,e in segs:
            if x<=a+(e-s): return s+(x-a)
            a+=e-s
        return segs[-1][1]
    times.append((real(acc), real(acc+span)))
    acc+=span
caps=[]
for j in range(0,len(words),2):
    frm=round(times[j][0]*30); to=round(times[min(j+2,len(words)-1)][0]*30) if j+2<len(words) else round(times[-1][1]*30)+2
    caps.append({"from":frm,"to":max(to,frm+6),"text":" ".join(words[j:j+2])})
caps[0]["from"]=0
with open("src/captions.ts","w") as f:
    f.write("export const CAPTIONS = "+json.dumps(caps)+";\n")
print(len(caps),"caps, last",caps[-1])
