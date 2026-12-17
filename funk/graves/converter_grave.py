import sys, subprocess, numpy as np
from scipy.io import wavfile
src, out = sys.argv[1], sys.argv[2]
raw = out + '_raw.wav'
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-vn','-ac','2','-ar','44100','-c:a','pcm_s16le',raw],check=True)
sr,x = wavfile.read(raw); x = x.astype(float)/32768; m = np.abs(x).max(1)
idx = np.where(m > 10**(-60/20))[0]; ev=[]; s=p=idx[0]
for j in idx[1:]:
    if j-p > int(.05*sr): ev.append((s,p)); s=j
    p=j
ev.append((s,p))
for a,b in ev: print('evento', round(a/sr,3), round((b-a)/sr,3), 's pico', round(m[a:b+1].max(),2))
a,b = max(ev, key=lambda e: e[1]-e[0])
y = x[max(a-int(.001*sr),0):b+int(.02*sr)].copy()
def f0(seg):
    X=np.abs(np.fft.rfft(seg*np.hanning(len(seg)),1<<18)); fr=np.fft.rfftfreq(1<<18,1/sr); k=(fr>25)&(fr<400); return fr[k][X[k].argmax()]
f = [round(f0(y[int(t*sr):int((t+.12)*sr),0]),1) for t in (.05,.2,.4) if (t+.12)*sr < len(y)]
names='C C# D D# E F F# G G# A A# B'.split()
n = int(round(12*np.log2(f[-1]/440)+69)); print('nota', f, names[n%12]+str(n//12-1), 'clip', int((np.abs(y)>.998).sum()))
k=int(.015*sr); y[-k:] *= np.linspace(1,0,k)[:,None]; y = y/np.abs(y).max()*10**(-1/20)
wavfile.write(out+'.wav', sr, (y*32767).astype(np.int16))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',out+'.wav','-c:a','libmp3lame','-b:a','320k',out+'.mp3'],check=True)
print(out, round(len(y)/sr,2),'s')
