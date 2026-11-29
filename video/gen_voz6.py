import json,urllib.request,subprocess
K=__import__('os').environ['ELEVENLABS_API_KEY']
out={}
for name,text in json.load(open('narracion6.json')):
    body=json.dumps({"text":text,"model_id":"eleven_multilingual_v2","language_code":"es","voice_settings":{"stability":0.45,"similarity_boost":0.8,"style":0.35,"use_speaker_boost":True,"speed":1.06}}).encode()
    req=urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/CFNUvNr80GexCH1pyfTY?output_format=mp3_44100_192",data=body,headers={"xi-api-key":K,"Content-Type":"application/json"})
    open(f"voz6/{name}.mp3","wb").write(urllib.request.urlopen(req).read())
    out[name]=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f"voz6/{name}.mp3"],capture_output=True,text=True).stdout)
    print(name,round(out[name],2),flush=True)
json.dump(out,open('voz6/dur.json','w'))
