import subprocess
TOTAL=74.0
voz=[('v1',.5),('v2',10.9),('v3',14.3),('v4',20.8),('v5',28.5),('v6',41.4),('v7',49.0),('v8',59.6),('v9',66.3)]
cues=[(.3,'golpe',-8),(5.5,'whoosh',-6),(10.9,'golpe',-6),(12.3,'pop',-10),(14.3,'chispa',-8),(21.4,'pop',-12),(22.6,'pop',-12),(24.0,'pop',-12),(26.3,'pop',-12),
 (28.4,'whoosh',-6),(29.4,'pop',-10),(35.0,'teclas',-14),(36.6,'pop',-10),(41.0,'whoosh',-6),(42.6,'pop',-12),(43.7,'pop',-12),(44.8,'pop',-12),(45.9,'pop',-12),
 (49.8,'select',-8),(51.4,'select',-8),(53.0,'select',-8),(54.1,'select',-8),(55.3,'select',-8),(59.4,'golpe',-6),(70.2,'chispa',-6)]
ins=['-stream_loop','1','-i','audio/musica.mp3']; f=[]; idx=1; vl=[]; sl=[]
for n,t in voz:
    ins+=['-i',f'voz6/{n}.mp3']; d=int(t*1000); f.append(f'[{idx}:a]adelay={d}|{d},aformat=channel_layouts=stereo[v{idx}]'); vl.append(f'[v{idx}]'); idx+=1
for t,n,g in cues:
    ins+=['-i',f'audio/sfx_{n}.mp3']; d=int(t*1000); f.append(f'[{idx}:a]adelay={d}|{d},volume={g}dB,aformat=channel_layouts=stereo[s{idx}]'); sl.append(f'[s{idx}]'); idx+=1
f.append(''.join(vl)+f'amix=inputs={len(vl)}:normalize=0,apad,atrim=0:{TOTAL}[voz]')
f.append('[voz]asplit=2[voz1][vozkey]')
f.append(f'[0:a]atrim=0:{TOTAL},afade=t=in:d=0.8,afade=t=out:st={TOTAL-3}:d=3,volume=-7dB,aformat=channel_layouts=stereo[mus]')
f.append('[mus][vozkey]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=500[musd]')
f.append(''.join(sl)+f'amix=inputs={len(sl)}:normalize=0,apad,atrim=0:{TOTAL}[sfx]')
f.append('[voz1][musd][sfx]amix=inputs=3:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[aout]')
subprocess.run(['ffmpeg','-y','-loglevel','error',*ins,'-filter_complex',';'.join(f),'-map','[aout]','-ar','48000','-t',str(TOTAL),'audio/mezcla6.wav'],check=True,timeout=150)
