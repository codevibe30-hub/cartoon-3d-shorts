import subprocess, numpy as np, wave, struct
SR=48000
subprocess.run(['ffmpeg','-y','-v','error','-i','voice/narasi.mp3','-ar',str(SR),'-ac','1','audio/voice.wav'],check=True)
w=wave.open('audio/voice.wav'); n=w.getnframes()
voice=np.frombuffer(w.readframes(n),dtype=np.int16).astype(np.float64)/32768
dur=n/SR; t=np.arange(n)/SR
# original gentle pad: C - Am - F - G, 4s per chord, soft pluck arpeggio
chords=[(261.63,329.63,392.0),(220.0,261.63,329.63),(174.61,220.0,261.63),(196.0,246.94,293.66)]
music=np.zeros(n)
for i in range(int(dur//4)+1):
    ch=chords[i%4]; a=int(i*4*SR); b=min(n,int((i+1)*4*SR)); tt=np.arange(b-a)/SR
    env=np.minimum(1,tt/0.6)*np.minimum(1,(4-tt)/0.8)
    for f in ch: music[a:b]+=0.16*np.sin(2*np.pi*f*tt)*env+0.05*np.sin(2*np.pi*f*2*tt)*env
    for j,f in enumerate(ch+(ch[1]*2,)):
        s=int(j*1.0*SR); L=min(b-a-s,int(1.4*SR))
        if L>0:
            pt=np.arange(L)/SR
            music[a+s:a+s+L]+=0.12*np.sin(2*np.pi*f*2*pt)*np.exp(-pt*3.2)
# soft pop at balloon release (~80% ) + warm chime at payoff (~90%)
for at,freq,amp,dec in [(0.80,520,0.25,18),(0.90,880,0.16,3.0),(0.925,1318,0.12,3.0)]:
    s=int(at*n); L=min(n-s,int(1.2*SR)); pt=np.arange(L)/SR
    music[s:s+L]+=amp*np.sin(2*np.pi*freq*pt)*np.exp(-pt*dec)
fade=int(0.8*SR); music[-fade:]*=np.linspace(1,0,fade); music[:int(0.3*SR)]*=np.linspace(0,1,int(0.3*SR))
def rms(x): return float(np.sqrt(np.mean(x**2)))
voice *= 0.16/rms(voice)  # TTS mentah pelan (-23 LUFS) -> angkat dulu
vr, mr = rms(voice), rms(music)
music *= (0.5*vr)/mr
mix = voice + music
peak=np.max(np.abs(mix)); 
if peak>0.89: mix*=0.89/peak
print(f"dur={dur:.2f}s voiceRMS={vr:.4f} musicRMS={rms(music):.4f} ratio={rms(music)/vr:.3f} peak={np.max(np.abs(mix)):.3f}")
out=wave.open('audio/mix.wav','wb'); out.setnchannels(1); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((mix*32767).astype(np.int16).tobytes()); out.close()
