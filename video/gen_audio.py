import json,sys,urllib.request,os
K=__import__('os').environ['ELEVENLABS_API_KEY']
def post(url,body,out):
    req=urllib.request.Request(url,data=json.dumps(body).encode(),headers={"xi-api-key":K,"Content-Type":"application/json"})
    try:
        open(out,"wb").write(urllib.request.urlopen(req,timeout=300).read()); print("ok",out,flush=True)
    except urllib.error.HTTPError as e: print("ERR",out,e.code,e.read()[:400],flush=True)
music_prompt=("Instrumental score for a 60-second product film about a classroom tool in northern Mexico. "
 "Warm, hopeful, cinematic but intimate. 0-14s: sparse felt piano and soft pulsing synth, a ticking clock texture, slight tension. "
 "14s: a lift, light percussion enters (brushed drums, soft claps), warm strings and plucked guitar with subtle Mexican folk color, steady 100 BPM groove. "
 "38-50s: builds with layered strings and a gentle rising arpeggio. 50-60s: resolves to a bright, emotional final chord and a soft tail. No vocals.")
post("https://api.elevenlabs.io/v1/music",{"prompt":music_prompt,"music_length_ms":60000,"model_id":"music_v1","force_instrumental":True},"audio/musica.mp3")
sfx={
 "select":("Soft UI click, crisp and subtle, like selecting an object in a design editor",0.5),
 "pop":("Small soft pop, bubbly UI notification, gentle",0.5),
 "whoosh":("Short soft airy whoosh transition, smooth",0.8),
 "papel":("Sheet of paper being picked up and placed on a desk, rustle",1.0),
 "tira":("Quick paper strip sliding, soft swish of paper",0.6),
 "camara":("Phone camera shutter click, soft modern",0.5),
 "scan":("Gentle digital scanning sweep, soft shimmer",1.2),
 "chispa":("Magical soft sparkle chime, single bright twinkle",1.2),
 "tic":("Single soft mechanical tick of a counter wheel",0.3),
 "golpe":("Deep soft cinematic boom impact with warm tail",1.8),
 "firma":("Pen signing a signature on paper, quick scribble",1.2),
 "teclas":("Soft keyboard typing, a few quick keystrokes",0.8),
}
for k,(t,d) in sfx.items():
    post("https://api.elevenlabs.io/v1/sound-generation",{"text":t,"duration_seconds":max(0.5,d),"prompt_influence":0.6},f"audio/sfx_{k}.mp3")
